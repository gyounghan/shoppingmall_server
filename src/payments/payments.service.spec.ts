import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { PaymentsRepository } from './repositories/payments.repository';
import { InicisService } from './services/inicis.service';
import { PaymentStatus } from './entities/payment.entity';
import { OrderStatus } from '../orders/entities/order.entity';
import { PaymentMethod } from './enums/payment-method.enum';
import { ForbiddenException } from '@nestjs/common';
import {
  OrderNotFoundException,
  OrderAlreadyPaidException,
  PaymentNotFoundException,
  PaymentAlreadyCompletedException,
  PaymentAmountMismatchException,
  PaymentApprovalFailedException,
  PaymentRefundFailedException,
} from '../common/exceptions';

describe('PaymentsService', () => {
  let service: PaymentsService;

  const mockOrder = {
    id: 'order-123',
    orderNumber: 'MJ20250115143045123456',
    userId: 'user-123',
    guestName: null,
    guestEmail: 'test@test.com',
    guestPhone: null,
    recipientName: '홍길동',
    recipientPhone: '010-1234-5678',
    postalCode: '12345',
    address: '서울시 강남구',
    addressDetail: '101호',
    totalAmount: 50000,
    status: OrderStatus.PENDING,
    note: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPayment = {
    id: 'pay-123',
    orderId: 'order-123',
    merchantUid: 'MJ20250115143045ABCDEF',
    paymentMethod: PaymentMethod.CARD,
    amount: 50000,
    status: PaymentStatus.PENDING,
    pgTid: null,
    pgProvider: 'inicis',
    pgResultCode: null,
    pgResultMessage: null,
    approvedAt: null,
    cardNumber: null,
    cardCompany: null,
    bankName: null,
    buyerName: null,
    buyerEmail: 'test@test.com',
    approveToken: 'test-approve-token-abc123',
    meta: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockOrderItem = {
    id: 'item-123',
    orderId: 'order-123',
    productId: 'prod-123',
    optionId: null,
    quantity: 1,
    unitPrice: 50000,
    product: { name: '테스트 상품' },
  };

  const mockPaymentsRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findById: jest.fn(),
    findByOrderId: jest.fn(),
    findCompletedByOrderId: jest.fn(),
    findByMerchantUid: jest.fn(),
    findByPgTid: jest.fn(),
    findOrder: jest.fn(),
    findOrderByOrderNumber: jest.fn(),
    findOrderItemsByOrderId: jest.fn(),
    updateOrderStatus: jest.fn(),
    approveWithTransaction: jest.fn(),
    prepareWithLock: jest.fn(),
    findExpiredPending: jest.fn(),
  };

  const mockInicisService = {
    getMid: jest.fn().mockReturnValue('INIpayTest'),
    generateSignature: jest.fn().mockReturnValue('test-signature'),
    generateMKey: jest.fn().mockReturnValue('test-mkey'),
    requestApproval: jest.fn(),
    requestRefund: jest.fn(),
    verifyWebhookSignature: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PaymentsRepository, useValue: mockPaymentsRepository },
        { provide: InicisService, useValue: mockInicisService },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─────────────────────────────────────────────────────────────
  // prepare
  // ─────────────────────────────────────────────────────────────
  describe('prepare', () => {
    it('결제 준비 데이터를 생성하고 반환한다', async () => {
      mockPaymentsRepository.prepareWithLock.mockResolvedValue(mockPayment);
      mockPaymentsRepository.findOrder.mockResolvedValue(mockOrder);
      mockPaymentsRepository.findOrderItemsByOrderId.mockResolvedValue([mockOrderItem]);

      const result = await service.prepare({
        orderId: 'order-123',
        paymentMethod: PaymentMethod.CARD,
      });

      expect(result.paymentId).toBe('pay-123');
      expect(result.mid).toBe('INIpayTest');
      expect(result.orderNumber).toBe('MJ20250115143045123456');
      expect(result.price).toBe(50000);
      expect(result.signature).toBe('test-signature');
      expect(result.mKey).toBe('test-mkey');
      expect(result.goodName).toBe('테스트 상품');
    });

    it('주문이 없으면 OrderNotFoundException을 던진다', async () => {
      mockPaymentsRepository.prepareWithLock.mockRejectedValue(
        new Error('ORDER_NOT_FOUND:nonexistent'),
      );

      await expect(
        service.prepare({ orderId: 'nonexistent', paymentMethod: PaymentMethod.CARD }),
      ).rejects.toThrow(OrderNotFoundException);
    });

    it('이미 결제 완료된 주문이면 OrderAlreadyPaidException을 던진다', async () => {
      mockPaymentsRepository.prepareWithLock.mockImplementation(
        async (_orderId, _method, validateOrder) => {
          validateOrder({ ...mockOrder, status: OrderStatus.PAID });
        },
      );

      await expect(
        service.prepare({ orderId: 'order-123', paymentMethod: PaymentMethod.CARD }),
      ).rejects.toThrow(OrderAlreadyPaidException);
    });

    it('이미 완료된 결제가 존재하면 PaymentAlreadyCompletedException을 던진다', async () => {
      mockPaymentsRepository.prepareWithLock.mockImplementation(
        async (_orderId, _method, _validateOrder, validatePayment) => {
          _validateOrder(mockOrder);
          validatePayment({ ...mockPayment, id: 'existing-pay', status: PaymentStatus.COMPLETED });
        },
      );

      await expect(
        service.prepare({ orderId: 'order-123', paymentMethod: PaymentMethod.CARD }),
      ).rejects.toThrow(PaymentAlreadyCompletedException);
    });

    it('여러 상품 주문 시 "상품명 외 N건"으로 표시한다', async () => {
      mockPaymentsRepository.prepareWithLock.mockResolvedValue(mockPayment);
      mockPaymentsRepository.findOrder.mockResolvedValue(mockOrder);
      mockPaymentsRepository.findOrderItemsByOrderId.mockResolvedValue([
        mockOrderItem,
        { ...mockOrderItem, id: 'item-456', product: { name: '두번째 상품' } },
      ]);

      const result = await service.prepare({
        orderId: 'order-123',
        paymentMethod: PaymentMethod.CARD,
      });

      expect(result.goodName).toBe('테스트 상품 외 1건');
    });
  });

  // ─────────────────────────────────────────────────────────────
  // approve
  // ─────────────────────────────────────────────────────────────
  describe('approve', () => {
    const approveDto = {
      paymentId: 'pay-123',
      approveToken: 'test-approve-token-abc123',
      authToken: 'test-auth-token',
      timestamp: '20250115143045',
      mid: 'INIpayTest',
      orderNumber: 'MJ20250115143045123456',
      price: 50000,
    };

    it('승인 성공 시 트랜잭션으로 Payment와 Order 상태를 원자적 업데이트한다', async () => {
      const pendingPayment = { ...mockPayment };
      mockPaymentsRepository.findById.mockResolvedValue(pendingPayment);
      mockPaymentsRepository.approveWithTransaction.mockResolvedValue(pendingPayment);
      mockInicisService.requestApproval.mockResolvedValue({
        resultCode: '0000',
        resultMsg: '성공',
        tid: 'StdpayISP_test123',
        payMethod: 'Card',
        applDate: '20250115',
        applTime: '143045',
        cardNum: '1234-****-****-5678',
        cardName: '신한카드',
        MOID: 'MJ20250115143045123456',
        TotPrice: '50000',
      });

      const result = await service.approve(approveDto);

      expect(mockInicisService.requestApproval).toHaveBeenCalled();
      expect(mockPaymentsRepository.approveWithTransaction).toHaveBeenCalledWith(
        expect.objectContaining({ status: PaymentStatus.COMPLETED }),
        OrderStatus.PAID,
      );
      expect(result.id).toBe('pay-123');
    });

    it('DB 저장 실패 시 망취소를 실행하고 예외를 던진다', async () => {
      const pendingPayment = { ...mockPayment };
      mockPaymentsRepository.findById.mockResolvedValue(pendingPayment);
      mockInicisService.requestApproval.mockResolvedValue({
        resultCode: '0000',
        resultMsg: '성공',
        tid: 'StdpayISP_test123',
        payMethod: 'Card',
        applDate: '20250115',
        applTime: '143045',
        MOID: 'MJ20250115143045123456',
        TotPrice: '50000',
      });
      mockPaymentsRepository.approveWithTransaction.mockRejectedValue(
        new Error('DB connection lost'),
      );
      mockInicisService.requestRefund.mockResolvedValue({
        resultCode: '00',
        resultMsg: '망취소 성공',
      });
      // 망취소 후 DB 상태 업데이트 시도
      mockPaymentsRepository.save.mockResolvedValue(pendingPayment);

      await expect(service.approve(approveDto)).rejects.toThrow(
        PaymentApprovalFailedException,
      );

      // 망취소 API가 호출되었는지 확인
      expect(mockInicisService.requestRefund).toHaveBeenCalledWith({
        tid: 'StdpayISP_test123',
        msg: '서버 장애로 인한 망취소',
        price: 50000,
      });
    });

    it('DB 저장 실패 + 망취소도 실패하면 로그만 남기고 예외를 던진다', async () => {
      const pendingPayment = { ...mockPayment };
      mockPaymentsRepository.findById.mockResolvedValue(pendingPayment);
      mockInicisService.requestApproval.mockResolvedValue({
        resultCode: '0000',
        resultMsg: '성공',
        tid: 'StdpayISP_test123',
        payMethod: 'Card',
        applDate: '20250115',
        applTime: '143045',
        MOID: 'MJ20250115143045123456',
        TotPrice: '50000',
      });
      mockPaymentsRepository.approveWithTransaction.mockRejectedValue(
        new Error('DB connection lost'),
      );
      mockInicisService.requestRefund.mockRejectedValue(new Error('PG 서버 장애'));

      await expect(service.approve(approveDto)).rejects.toThrow(
        PaymentApprovalFailedException,
      );

      expect(mockInicisService.requestRefund).toHaveBeenCalled();
    });

    it('이미 완료된 결제는 PaymentAlreadyCompletedException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue({
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
      });

      await expect(service.approve(approveDto)).rejects.toThrow(
        PaymentAlreadyCompletedException,
      );
    });

    it('금액 불일치 시 PaymentAmountMismatchException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(mockPayment);

      await expect(
        service.approve({ ...approveDto, price: 99999 }),
      ).rejects.toThrow(PaymentAmountMismatchException);
    });

    it('승인 실패 시 Payment 상태를 FAILED로 변경하고 예외를 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue({ ...mockPayment });
      mockPaymentsRepository.save.mockResolvedValue(mockPayment);
      mockInicisService.requestApproval.mockResolvedValue({
        resultCode: 'V110',
        resultMsg: '카드번호 오류',
        tid: '',
        MOID: '',
        TotPrice: '50000',
      });

      await expect(service.approve(approveDto)).rejects.toThrow(
        PaymentApprovalFailedException,
      );
      expect(mockPaymentsRepository.save).toHaveBeenCalled();
    });

    it('승인 토큰이 불일치하면 ForbiddenException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue({ ...mockPayment });

      await expect(
        service.approve({ ...approveDto, approveToken: 'wrong-token' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('PG 응답 주문번호가 불일치하면 망취소 후 예외를 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue({ ...mockPayment });
      mockInicisService.requestApproval.mockResolvedValue({
        resultCode: '0000',
        resultMsg: '성공',
        tid: 'StdpayISP_test123',
        payMethod: 'Card',
        applDate: '20250115',
        applTime: '143045',
        MOID: 'WRONG_ORDER_NUMBER',
        TotPrice: '50000',
      });
      mockInicisService.requestRefund.mockResolvedValue({
        resultCode: '00',
        resultMsg: '망취소 성공',
      });
      mockPaymentsRepository.save.mockResolvedValue(mockPayment);

      await expect(service.approve(approveDto)).rejects.toThrow(
        PaymentApprovalFailedException,
      );
      expect(mockInicisService.requestRefund).toHaveBeenCalled();
    });

    it('PG 응답 금액이 불일치하면 망취소 후 예외를 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue({ ...mockPayment });
      mockInicisService.requestApproval.mockResolvedValue({
        resultCode: '0000',
        resultMsg: '성공',
        tid: 'StdpayISP_test123',
        payMethod: 'Card',
        applDate: '20250115',
        applTime: '143045',
        MOID: 'MJ20250115143045123456',
        TotPrice: '99999',
      });
      mockInicisService.requestRefund.mockResolvedValue({
        resultCode: '00',
        resultMsg: '망취소 성공',
      });
      mockPaymentsRepository.save.mockResolvedValue(mockPayment);

      await expect(service.approve(approveDto)).rejects.toThrow(
        PaymentApprovalFailedException,
      );
      expect(mockInicisService.requestRefund).toHaveBeenCalled();
    });

    it('존재하지 않는 결제는 PaymentNotFoundException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(null);

      await expect(service.approve(approveDto)).rejects.toThrow(PaymentNotFoundException);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // refund
  // ─────────────────────────────────────────────────────────────
  describe('refund', () => {
    it('PG TID가 있으면 KG이니시스 환불 API를 호출한다', async () => {
      const completedPayment = {
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
        pgTid: 'StdpayISP_test123',
      };
      mockPaymentsRepository.findById.mockResolvedValue(completedPayment);
      mockPaymentsRepository.save.mockResolvedValue(completedPayment);
      mockPaymentsRepository.updateOrderStatus.mockResolvedValue(undefined);
      mockInicisService.requestRefund.mockResolvedValue({
        resultCode: '00',
        resultMsg: '성공',
      });

      const result = await service.refund('pay-123', { reason: '고객 요청' });

      expect(mockInicisService.requestRefund).toHaveBeenCalledWith({
        tid: 'StdpayISP_test123',
        msg: '고객 요청',
        price: 50000,
        confirmPrice: undefined,
      });
      expect(mockPaymentsRepository.updateOrderStatus).toHaveBeenCalledWith(
        'order-123',
        OrderStatus.REFUNDED,
      );
      expect(result.id).toBe('pay-123');
    });

    it('PG TID가 없으면 로컬에서만 상태를 변경한다', async () => {
      const completedPayment = {
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
        pgTid: null,
      };
      mockPaymentsRepository.findById.mockResolvedValue(completedPayment);
      mockPaymentsRepository.save.mockResolvedValue(completedPayment);
      mockPaymentsRepository.updateOrderStatus.mockResolvedValue(undefined);

      await service.refund('pay-123', { reason: '고객 요청' });

      expect(mockInicisService.requestRefund).not.toHaveBeenCalled();
      expect(mockPaymentsRepository.updateOrderStatus).toHaveBeenCalledWith(
        'order-123',
        OrderStatus.REFUNDED,
      );
    });

    it('완료되지 않은 결제는 PaymentAlreadyCompletedException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(mockPayment); // PENDING

      await expect(
        service.refund('pay-123', { reason: '환불' }),
      ).rejects.toThrow(PaymentAlreadyCompletedException);
    });

    it('환불 금액이 결제 금액을 초과하면 PaymentAmountMismatchException을 던진다', async () => {
      const completedPayment = {
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
        pgTid: 'StdpayISP_test123',
      };
      mockPaymentsRepository.findById.mockResolvedValue(completedPayment);

      await expect(
        service.refund('pay-123', { reason: '환불', refundAmount: 99999 }),
      ).rejects.toThrow(PaymentAmountMismatchException);
    });

    it('환불 API 실패 시 PaymentRefundFailedException을 던진다', async () => {
      const completedPayment = {
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
        pgTid: 'StdpayISP_test123',
      };
      mockPaymentsRepository.findById.mockResolvedValue(completedPayment);
      mockInicisService.requestRefund.mockResolvedValue({
        resultCode: '01',
        resultMsg: '환불 불가',
      });

      await expect(
        service.refund('pay-123', { reason: '환불' }),
      ).rejects.toThrow(PaymentRefundFailedException);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // handleWebhook
  // ─────────────────────────────────────────────────────────────
  describe('handleWebhook', () => {
    const webhookDto = {
      no_tid: 'VBANK_TID_123',
      no_oid: 'MJ20250115143045123456',
      cd_bank: '004',
      nm_inputer: '홍길동',
      amt_input: '50000',
      dt_trans: '20250115',
      tm_trans: '143045',
      cl_status: '21',
      cl_rltn: '',
    };

    it('입금 완료(cl_status=21)일 때 결제 상태를 업데이트한다', async () => {
      mockInicisService.verifyWebhookSignature.mockReturnValue(true);
      mockPaymentsRepository.findOrderByOrderNumber.mockResolvedValue(mockOrder);
      mockPaymentsRepository.findByOrderId.mockResolvedValue([mockPayment]);
      mockPaymentsRepository.save.mockResolvedValue(mockPayment);
      mockPaymentsRepository.updateOrderStatus.mockResolvedValue(undefined);

      await service.handleWebhook(webhookDto);

      expect(mockPaymentsRepository.save).toHaveBeenCalled();
      expect(mockPaymentsRepository.updateOrderStatus).toHaveBeenCalledWith(
        'order-123',
        OrderStatus.PAID,
      );
    });

    it('cl_status가 21이 아니면 무시한다', async () => {
      await service.handleWebhook({ ...webhookDto, cl_status: '11' });

      expect(mockPaymentsRepository.findOrderByOrderNumber).not.toHaveBeenCalled();
    });

    it('주문이 없으면 무시한다', async () => {
      mockPaymentsRepository.findOrderByOrderNumber.mockResolvedValue(null);

      await service.handleWebhook(webhookDto);

      expect(mockPaymentsRepository.save).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────────────────────
  // findByOrderId / findOne
  // ─────────────────────────────────────────────────────────────
  describe('findByOrderId', () => {
    it('주문의 모든 결제 기록을 반환한다', async () => {
      mockPaymentsRepository.findByOrderId.mockResolvedValue([mockPayment]);

      const result = await service.findByOrderId('order-123');

      expect(result).toHaveLength(1);
      expect(result[0].orderId).toBe('order-123');
    });
  });

  describe('findOne', () => {
    it('개별 결제를 조회한다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(mockPayment);

      const result = await service.findOne('pay-123');

      expect(result.id).toBe('pay-123');
    });

    it('존재하지 않는 결제는 PaymentNotFoundException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(PaymentNotFoundException);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 인가 검증 (findByOrderIdWithAuth / findOneWithAuth)
  // ─────────────────────────────────────────────────────────────
  describe('findByOrderIdWithAuth', () => {
    it('본인 주문의 결제를 조회한다', async () => {
      mockPaymentsRepository.findOrder.mockResolvedValue(mockOrder);
      mockPaymentsRepository.findByOrderId.mockResolvedValue([mockPayment]);

      const result = await service.findByOrderIdWithAuth('order-123', 'user-123', 'customer');

      expect(result).toHaveLength(1);
    });

    it('관리자는 타인 주문도 조회할 수 있다', async () => {
      mockPaymentsRepository.findOrder.mockResolvedValue(mockOrder);
      mockPaymentsRepository.findByOrderId.mockResolvedValue([mockPayment]);

      const result = await service.findByOrderIdWithAuth('order-123', 'other-user', 'admin');

      expect(result).toHaveLength(1);
    });

    it('타인 주문 조회 시 ForbiddenException을 던진다', async () => {
      mockPaymentsRepository.findOrder.mockResolvedValue(mockOrder);

      await expect(
        service.findByOrderIdWithAuth('order-123', 'other-user', 'customer'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('주문이 없으면 OrderNotFoundException을 던진다', async () => {
      mockPaymentsRepository.findOrder.mockResolvedValue(null);

      await expect(
        service.findByOrderIdWithAuth('nonexistent', 'user-123', 'customer'),
      ).rejects.toThrow(OrderNotFoundException);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // checkStatus
  // ─────────────────────────────────────────────────────────────
  describe('checkStatus', () => {
    it('결제 상태만 간소화하여 반환한다 (민감 정보 미포함)', async () => {
      const pendingPayment = { ...mockPayment, status: PaymentStatus.PENDING };
      mockPaymentsRepository.findById.mockResolvedValue(pendingPayment);

      const result = await service.checkStatus('pay-123');

      expect(result.id).toBe('pay-123');
      expect(result.status).toBe(PaymentStatus.PENDING);
      // 민감 정보가 포함되지 않는지 확인
      expect(result).not.toHaveProperty('buyerEmail');
      expect(result).not.toHaveProperty('cardNumber');
      expect(result).not.toHaveProperty('buyerName');
    });

    it('존재하지 않는 결제는 PaymentNotFoundException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(null);

      await expect(service.checkStatus('nonexistent')).rejects.toThrow(
        PaymentNotFoundException,
      );
    });
  });

  // ─────────────────────────────────────────────────────────────
  // cleanupExpiredPayments (CRON)
  // ─────────────────────────────────────────────────────────────
  describe('cleanupExpiredPayments', () => {
    it('30분 이상 PENDING인 결제를 EXPIRED로 처리한다', async () => {
      const expiredPayment = {
        ...mockPayment,
        id: 'expired-pay-1',
        createdAt: new Date(Date.now() - 60 * 60 * 1000), // 1시간 전
      };
      mockPaymentsRepository.findExpiredPending.mockResolvedValue([expiredPayment]);
      mockPaymentsRepository.save.mockResolvedValue(expiredPayment);
      mockPaymentsRepository.findByOrderId.mockResolvedValue([expiredPayment]);
      mockPaymentsRepository.updateOrderStatus.mockResolvedValue(undefined);

      await service.cleanupExpiredPayments();

      expect(mockPaymentsRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: PaymentStatus.EXPIRED,
        }),
      );
      expect(mockPaymentsRepository.updateOrderStatus).toHaveBeenCalledWith(
        'order-123',
        OrderStatus.CANCELLED,
      );
    });

    it('만료된 결제가 없으면 아무 작업도 하지 않는다', async () => {
      mockPaymentsRepository.findExpiredPending.mockResolvedValue([]);

      await service.cleanupExpiredPayments();

      expect(mockPaymentsRepository.save).not.toHaveBeenCalled();
    });

    it('다른 유효 결제가 있으면 주문을 취소하지 않는다', async () => {
      const expiredPayment = {
        ...mockPayment,
        id: 'expired-pay-1',
        createdAt: new Date(Date.now() - 60 * 60 * 1000),
      };
      const activePayment = {
        ...mockPayment,
        id: 'active-pay-2',
        status: PaymentStatus.COMPLETED,
      };
      mockPaymentsRepository.findExpiredPending.mockResolvedValue([expiredPayment]);
      mockPaymentsRepository.save.mockResolvedValue(expiredPayment);
      mockPaymentsRepository.findByOrderId.mockResolvedValue([expiredPayment, activePayment]);

      await service.cleanupExpiredPayments();

      expect(mockPaymentsRepository.save).toHaveBeenCalled();
      expect(mockPaymentsRepository.updateOrderStatus).not.toHaveBeenCalled();
    });

    it('개별 결제 처리 실패 시 나머지는 계속 진행한다', async () => {
      const expired1 = {
        ...mockPayment,
        id: 'expired-1',
        createdAt: new Date(Date.now() - 60 * 60 * 1000),
      };
      const expired2 = {
        ...mockPayment,
        id: 'expired-2',
        orderId: 'order-456',
        createdAt: new Date(Date.now() - 60 * 60 * 1000),
      };
      mockPaymentsRepository.findExpiredPending.mockResolvedValue([expired1, expired2]);
      mockPaymentsRepository.save
        .mockRejectedValueOnce(new Error('DB error'))
        .mockResolvedValueOnce(expired2);
      mockPaymentsRepository.findByOrderId.mockResolvedValue([expired2]);
      mockPaymentsRepository.updateOrderStatus.mockResolvedValue(undefined);

      await service.cleanupExpiredPayments();

      // 두 번째 결제는 정상 처리됨
      expect(mockPaymentsRepository.save).toHaveBeenCalledTimes(2);
    });
  });

  describe('findOneWithAuth', () => {
    it('본인 결제를 조회한다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentsRepository.findOrder.mockResolvedValue(mockOrder);

      const result = await service.findOneWithAuth('pay-123', 'user-123', 'customer');

      expect(result.id).toBe('pay-123');
    });

    it('타인 결제 조회 시 ForbiddenException을 던진다', async () => {
      mockPaymentsRepository.findById.mockResolvedValue(mockPayment);
      mockPaymentsRepository.findOrder.mockResolvedValue(mockOrder);

      await expect(
        service.findOneWithAuth('pay-123', 'other-user', 'customer'),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
