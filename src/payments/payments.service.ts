import { Injectable, Logger, ForbiddenException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { OrderStatus } from '../orders/entities/order.entity';
import { UserRole } from '../auth/entities/user.entity';
import { PreparePaymentDto } from './dto/prepare-payment.dto';
import { PreparePaymentResponseDto } from './dto/prepare-payment-response.dto';
import { ApprovePaymentDto } from './dto/approve-payment.dto';
import { RefundPaymentDto } from './dto/refund-payment.dto';
import { WebhookPaymentDto } from './dto/webhook-payment.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { PaymentStatusResponseDto } from './dto/payment-status-response.dto';
import { PaymentsRepository } from './repositories/payments.repository';
import { InicisService } from './services/inicis.service';
import { generateTimestamp } from './services/inicis-crypto.util';
import {
  OrderNotFoundException,
  OrderAlreadyPaidException,
  PaymentNotFoundException,
  PaymentAlreadyCompletedException,
  PaymentAmountMismatchException,
  PaymentApprovalFailedException,
  PaymentRefundFailedException,
} from '../common/exceptions';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly paymentsRepository: PaymentsRepository,
    private readonly inicisService: InicisService,
  ) {}

  /**
   * 결제 준비 — Payment(PENDING) 생성 + 프론트엔드 초기화 데이터 반환
   */
  async prepare(
    dto: PreparePaymentDto,
    userId?: string,
  ): Promise<PreparePaymentResponseDto> {
    const { orderId, paymentMethod } = dto;

    // 비관적 락으로 동시성 제어 — 동일 주문 중복 결제 방지
    let saved: Payment;
    try {
      saved = await this.paymentsRepository.prepareWithLock(
        orderId,
        paymentMethod,
        (order) => {
          if (order.status !== OrderStatus.PENDING) {
            throw new OrderAlreadyPaidException(orderId);
          }
          // 주문 소유권 검증 (IDOR 방지)
          // 회원 주문은 본인만, 비회원 주문(userId=null)은 누구나 가능
          if (userId && order.userId && order.userId !== userId) {
            throw new ForbiddenException('본인의 주문만 결제할 수 있습니다.');
          }
        },
        (existingPayment) => {
          if (existingPayment) {
            throw new PaymentAlreadyCompletedException(existingPayment.id);
          }
        },
      );
    } catch (error) {
      // prepareWithLock 내부에서 던진 비즈니스 예외는 그대로 전파
      if (
        error instanceof OrderAlreadyPaidException ||
        error instanceof PaymentAlreadyCompletedException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      // ORDER_NOT_FOUND 에러를 적절한 예외로 변환
      if (error instanceof Error && error.message.startsWith('ORDER_NOT_FOUND:')) {
        throw new OrderNotFoundException(orderId);
      }
      throw error;
    }

    const order = await this.paymentsRepository.findOrder(orderId);
    if (!order) {
      throw new OrderNotFoundException(orderId);
    }
    const price = Number(order.totalAmount);
    const ts = generateTimestamp();

    // 상품명 생성
    const orderItems = await this.paymentsRepository.findOrderItemsByOrderId(orderId);
    const goodName =
      orderItems.length > 0
        ? orderItems.length === 1
          ? orderItems[0].product?.name ?? '상품'
          : `${orderItems[0].product?.name ?? '상품'} 외 ${orderItems.length - 1}건`
        : '주문상품';

    const mid = this.inicisService.getMid();
    const signature = this.inicisService.generateSignature(order.orderNumber, price, ts);
    const mKey = this.inicisService.generateMKey();

    this.logger.log(`결제 준비 완료 - paymentId: ${saved.id}, merchantUid: ${saved.merchantUid}`);

    return new PreparePaymentResponseDto({
      paymentId: saved.id,
      approveToken: saved.approveToken!,
      mid,
      orderNumber: order.orderNumber,
      price,
      timestamp: ts,
      signature,
      mKey,
      goodName,
      buyerName: order.recipientName ?? order.guestName ?? '',
      buyerEmail: order.guestEmail ?? '',
    });
  }

  /**
   * 결제 승인 — KG이니시스 승인 API 호출 + Payment/Order 트랜잭션 업데이트 + 망취소
   */
  async approve(dto: ApprovePaymentDto): Promise<PaymentResponseDto> {
    const { paymentId, approveToken, authToken, timestamp, mid, orderNumber, price } = dto;

    const payment = await this.findPaymentOrFail(paymentId);

    if (payment.status !== PaymentStatus.PENDING) {
      throw new PaymentAlreadyCompletedException(paymentId);
    }

    // 1회성 승인 토큰 검증 — prepare 단계에서 발급된 토큰만 허용
    if (!payment.approveToken || payment.approveToken !== approveToken) {
      this.logger.warn(`승인 토큰 불일치 - paymentId: ${paymentId}`);
      throw new ForbiddenException('유효하지 않은 승인 토큰입니다.');
    }

    // 클라이언트 금액과 서버 DB 금액 일치 확인 (위변조 방지)
    const serverPrice = Number(payment.amount);
    if (serverPrice !== price) {
      throw new PaymentAmountMismatchException(serverPrice, price);
    }

    // PG사 승인 요청은 서버 DB 금액만 사용 (클라이언트 입력값 신뢰하지 않음)
    // authUrl은 SSRF 방지를 위해 서버에서 고정 URL 사용
    const result = await this.inicisService.requestApproval({
      authToken,
      timestamp,
      mid,
      orderNumber,
      price: serverPrice,
    });

    if (result.resultCode !== '0000') {
      payment.status = PaymentStatus.FAILED;
      payment.pgResultCode = result.resultCode;
      payment.pgResultMessage = result.resultMsg;
      await this.paymentsRepository.save(payment);

      throw new PaymentApprovalFailedException(result.resultCode, result.resultMsg);
    }

    // PG 응답 무결성 검증 — 주문번호/금액 일치 확인
    if (result.MOID && result.MOID !== orderNumber) {
      this.logger.error(
        `PG 응답 주문번호 불일치 - expected: ${orderNumber}, received: ${result.MOID}`,
      );
      await this.executeNetCancel(result.tid, serverPrice, paymentId);
      throw new PaymentApprovalFailedException(
        'MOID_MISMATCH',
        'PG 응답 주문번호가 일치하지 않아 망취소 처리되었습니다.',
      );
    }
    if (result.TotPrice && Number(result.TotPrice) !== serverPrice) {
      this.logger.error(
        `PG 응답 금액 불일치 - expected: ${serverPrice}, received: ${result.TotPrice}`,
      );
      await this.executeNetCancel(result.tid, serverPrice, paymentId);
      throw new PaymentApprovalFailedException(
        'PRICE_MISMATCH',
        'PG 응답 금액이 일치하지 않아 망취소 처리되었습니다.',
      );
    }

    // 승인 성공 — Payment 데이터 세팅 + 승인 토큰 무효화
    payment.approveToken = null;
    payment.status = PaymentStatus.COMPLETED;
    payment.pgTid = result.tid;
    payment.pgResultCode = result.resultCode;
    payment.pgResultMessage = result.resultMsg;
    payment.approvedAt = `${result.applDate}${result.applTime}`;
    payment.cardNumber = result.cardNum ?? null;
    payment.cardCompany = result.cardName ?? null;
    payment.bankName = result.bankName ?? null;
    payment.buyerName = result.buyerName ?? payment.buyerName;
    payment.buyerEmail = result.buyerEmail ?? payment.buyerEmail;

    // Payment + Order 상태를 트랜잭션으로 원자적 업데이트
    // 실패 시 망취소(Net Cancel)로 PG 승인 자동 취소
    try {
      await this.paymentsRepository.approveWithTransaction(payment, OrderStatus.PAID);
    } catch (dbError) {
      this.logger.error(
        `DB 저장 실패 — 망취소 시도: paymentId=${paymentId}, tid=${result.tid}`,
        dbError instanceof Error ? dbError.stack : undefined,
      );

      await this.executeNetCancel(result.tid, serverPrice, paymentId);

      throw new PaymentApprovalFailedException(
        'DB_SAVE_FAILED',
        'PG 승인 후 DB 저장 실패로 망취소 처리되었습니다. 다시 시도해주세요.',
      );
    }

    this.logger.log(`결제 승인 완료 - paymentId: ${paymentId}, tid: ${result.tid}`);

    return new PaymentResponseDto(payment);
  }

  /**
   * 망취소 — PG 승인 성공 후 서버 DB 저장 실패 시 PG 승인을 즉시 취소
   */
  private async executeNetCancel(
    tid: string,
    price: number,
    paymentId: string,
  ): Promise<void> {
    try {
      const refundResult = await this.inicisService.requestRefund({
        tid,
        msg: '서버 장애로 인한 망취소',
        price,
      });

      if (refundResult.resultCode === '00') {
        this.logger.log(`망취소 성공 - paymentId: ${paymentId}, tid: ${tid}`);
        // DB가 접근 가능하면 상태 업데이트 시도 (최선 노력)
        try {
          const payment = await this.paymentsRepository.findById(paymentId);
          if (payment) {
            payment.status = PaymentStatus.NET_CANCELLED;
            payment.pgTid = tid;
            payment.pgResultCode = 'NET_CANCEL';
            payment.pgResultMessage = '망취소 처리됨';
            await this.paymentsRepository.save(payment);
          }
        } catch {
          this.logger.warn(`망취소 후 DB 상태 업데이트 실패 - paymentId: ${paymentId}`);
        }
      } else {
        this.logger.error(
          `망취소 실패 - paymentId: ${paymentId}, tid: ${tid}, ` +
          `code: ${refundResult.resultCode}, msg: ${refundResult.resultMsg}`,
        );
      }
    } catch (cancelError) {
      this.logger.error(
        `망취소 API 호출 실패 - paymentId: ${paymentId}, tid: ${tid}. ` +
        '수동 확인 필요!',
        cancelError instanceof Error ? cancelError.stack : undefined,
      );
    }
  }

  /**
   * 환불 — KG이니시스 취소 API 호출 + 상태 업데이트
   */
  async refund(paymentId: string, dto: RefundPaymentDto): Promise<PaymentResponseDto> {
    const payment = await this.findPaymentOrFail(paymentId);

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new PaymentAlreadyCompletedException(paymentId);
    }

    // 환불 금액이 결제 금액을 초과하는지 검증
    if (dto.refundAmount !== undefined && dto.refundAmount > Number(payment.amount)) {
      throw new PaymentAmountMismatchException(Number(payment.amount), dto.refundAmount);
    }

    if (!payment.pgTid) {
      // pgTid 없으면 PG사 환불 불필요 (테스트/레거시 데이터)
      payment.status = PaymentStatus.REFUNDED;
      await this.paymentsRepository.save(payment);
      await this.paymentsRepository.updateOrderStatus(payment.orderId, OrderStatus.REFUNDED);
      return new PaymentResponseDto(payment);
    }

    const result = await this.inicisService.requestRefund({
      tid: payment.pgTid,
      msg: dto.reason,
      price: Number(payment.amount),
      confirmPrice: dto.refundAmount,
    });

    if (result.resultCode !== '00') {
      throw new PaymentRefundFailedException(result.resultCode, result.resultMsg);
    }

    payment.status = PaymentStatus.REFUNDED;
    await this.paymentsRepository.save(payment);

    await this.paymentsRepository.updateOrderStatus(payment.orderId, OrderStatus.REFUNDED);

    this.logger.log(`결제 환불 완료 - paymentId: ${paymentId}`);

    return new PaymentResponseDto(payment);
  }

  /**
   * 가상계좌 입금통보 웹훅 처리
   */
  async handleWebhook(dto: WebhookPaymentDto): Promise<void> {
    const { no_tid, no_oid, amt_input, cl_status } = dto;

    // 입금 완료(cl_status=21)만 처리
    if (cl_status !== '21') {
      this.logger.log(`웹훅 무시 - status: ${cl_status}, oid: ${no_oid}`);
      return;
    }

    // 서명 검증 — 프로덕션에서는 서명 불일치 시 즉시 차단
    const isValid = this.inicisService.verifyWebhookSignature(
      this.inicisService.getMid(),
      no_tid,
      amt_input,
      dto.cl_rltn,
    );
    if (!isValid) {
      this.logger.warn(`웹훅 서명 불일치 - oid: ${no_oid}, tid: ${no_tid}`);
      // development에서만 서명 검증 우회 허용 (테스트 편의)
      if (process.env.NODE_ENV !== 'development') {
        return;
      }
    }

    const order = await this.paymentsRepository.findOrderByOrderNumber(no_oid);
    if (!order) {
      this.logger.warn(`웹훅 - 주문 없음: ${no_oid}`);
      return;
    }

    const payments = await this.paymentsRepository.findByOrderId(order.id);
    const payment = payments.find((p) => p.status === PaymentStatus.PENDING);

    if (!payment) {
      this.logger.warn(`웹훅 - 대기 중인 결제 없음: ${no_oid}`);
      return;
    }

    payment.status = PaymentStatus.COMPLETED;
    payment.pgTid = no_tid;
    payment.approvedAt = `${dto.dt_trans}${dto.tm_trans}`;
    await this.paymentsRepository.save(payment);

    await this.paymentsRepository.updateOrderStatus(order.id, OrderStatus.PAID);

    this.logger.log(`가상계좌 입금 확인 - oid: ${no_oid}, amount: ${amt_input}`);
  }

  async findByOrderId(orderId: string): Promise<PaymentResponseDto[]> {
    const payments = await this.paymentsRepository.findByOrderId(orderId);
    return payments.map((p) => new PaymentResponseDto(p));
  }

  async findByOrderIdWithAuth(
    orderId: string,
    userId: string,
    userRole: string,
  ): Promise<PaymentResponseDto[]> {
    const order = await this.paymentsRepository.findOrder(orderId);
    if (!order) {
      throw new OrderNotFoundException(orderId);
    }
    if (userRole !== UserRole.ADMIN && order.userId !== userId) {
      throw new ForbiddenException('본인의 주문만 조회할 수 있습니다.');
    }
    return this.findByOrderId(orderId);
  }

  async findOne(paymentId: string): Promise<PaymentResponseDto> {
    const payment = await this.findPaymentOrFail(paymentId);
    return new PaymentResponseDto(payment);
  }

  async findOneWithAuth(
    paymentId: string,
    userId: string,
    userRole: string,
  ): Promise<PaymentResponseDto> {
    const payment = await this.findPaymentOrFail(paymentId);
    const order = await this.paymentsRepository.findOrder(payment.orderId);
    if (userRole !== UserRole.ADMIN && order?.userId !== userId) {
      throw new ForbiddenException('본인의 결제만 조회할 수 있습니다.');
    }
    return new PaymentResponseDto(payment);
  }

  /**
   * 결제 상태 확인 — 프론트가 approve 응답을 못 받았을 때 결제 결과 재조회
   */
  async checkStatus(paymentId: string): Promise<PaymentStatusResponseDto> {
    const payment = await this.findPaymentOrFail(paymentId);
    return new PaymentStatusResponseDto(payment);
  }

  /**
   * PENDING 결제 자동 정리 CRON — 30분마다 실행
   * 30분 이상 PENDING인 결제를 EXPIRED 처리하고 주문을 CANCELLED로 변경
   */
  @Cron(CronExpression.EVERY_30_MINUTES)
  async cleanupExpiredPayments(): Promise<void> {
    const threshold = new Date(Date.now() - 30 * 60 * 1000); // 30분 전

    const expiredPayments = await this.paymentsRepository.findExpiredPending(threshold);

    if (expiredPayments.length === 0) {
      return;
    }

    this.logger.log(`만료 PENDING 결제 정리 시작: ${expiredPayments.length}건`);

    for (const payment of expiredPayments) {
      try {
        payment.status = PaymentStatus.EXPIRED;
        payment.pgResultMessage = '결제 시간 초과로 자동 만료';
        await this.paymentsRepository.save(payment);

        // 해당 주문에 다른 유효한 결제가 없으면 주문도 취소
        const orderPayments = await this.paymentsRepository.findByOrderId(payment.orderId);
        const hasActivePayment = orderPayments.some(
          (p) => p.id !== payment.id && (p.status === PaymentStatus.COMPLETED || p.status === PaymentStatus.PENDING),
        );
        if (!hasActivePayment) {
          await this.paymentsRepository.updateOrderStatus(payment.orderId, OrderStatus.CANCELLED);
        }

        this.logger.log(`결제 만료 처리 - paymentId: ${payment.id}, orderId: ${payment.orderId}`);
      } catch (error) {
        this.logger.error(
          `결제 만료 처리 실패 - paymentId: ${payment.id}`,
          error instanceof Error ? error.stack : undefined,
        );
      }
    }

    this.logger.log(`만료 PENDING 결제 정리 완료: ${expiredPayments.length}건`);
  }

  private async findPaymentOrFail(paymentId: string): Promise<Payment> {
    const payment = await this.paymentsRepository.findById(paymentId);
    if (!payment) {
      throw new PaymentNotFoundException(paymentId);
    }
    return payment;
  }
}
