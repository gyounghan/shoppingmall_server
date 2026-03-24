import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, LessThan, Repository } from 'typeorm';
import { Payment, PaymentStatus } from '../entities/payment.entity';
import { Order, OrderStatus } from '../../orders/entities/order.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';
import * as crypto from 'crypto';
import { generateMerchantUid } from '../services/inicis-crypto.util';

@Injectable()
export class PaymentsRepository {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    private readonly dataSource: DataSource,
  ) {}

  create(data: Partial<Payment>): Payment {
    return this.paymentRepo.create(data as Payment);
  }

  save(payment: Payment): Promise<Payment> {
    return this.paymentRepo.save(payment);
  }

  findById(id: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { id } });
  }

  findByOrderId(orderId: string): Promise<Payment[]> {
    return this.paymentRepo.find({ where: { orderId } });
  }

  findCompletedByOrderId(orderId: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({
      where: { orderId, status: PaymentStatus.COMPLETED },
    });
  }

  findByMerchantUid(merchantUid: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { merchantUid } });
  }

  findByPgTid(pgTid: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { pgTid } });
  }

  findOrder(orderId: string): Promise<Order | null> {
    return this.orderRepo.findOne({ where: { id: orderId } });
  }

  findOrderByOrderNumber(orderNumber: string): Promise<Order | null> {
    return this.orderRepo.findOne({ where: { orderNumber } });
  }

  findOrderItemsByOrderId(orderId: string): Promise<OrderItem[]> {
    return this.orderItemRepo.find({
      where: { orderId },
      relations: ['product'],
    });
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    return this.orderRepo.update({ id: orderId }, { status }).then(() => undefined);
  }

  /**
   * PG 승인 성공 후 Payment + Order 상태를 트랜잭션으로 원자적 업데이트
   */
  async approveWithTransaction(
    payment: Payment,
    orderStatus: OrderStatus,
  ): Promise<Payment> {
    return this.dataSource.transaction(async (manager) => {
      const saved = await manager.save(Payment, payment);
      await manager.update(Order, { id: payment.orderId }, { status: orderStatus });
      return saved;
    });
  }

  /**
   * 결제 준비 — SELECT FOR UPDATE 비관적 락으로 동시성 제어
   */
  async prepareWithLock(
    orderId: string,
    paymentMethod: string,
    validateOrder: (order: Order) => void,
    validatePayment: (payment: Payment | null) => void,
  ): Promise<Payment> {
    return this.dataSource.transaction(async (manager) => {
      // SELECT FOR UPDATE — 동일 주문 동시 접근 차단
      const order = await manager.findOne(Order, {
        where: { id: orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new Error(`ORDER_NOT_FOUND:${orderId}`);
      }

      validateOrder(order);

      const existingPayment = await manager.findOne(Payment, {
        where: { orderId, status: PaymentStatus.COMPLETED },
      });
      validatePayment(existingPayment);

      const merchantUid = generateMerchantUid();
      const approveToken = crypto.randomBytes(32).toString('hex');
      const payment = manager.create(Payment, {
        orderId,
        merchantUid,
        paymentMethod,
        amount: Number(order.totalAmount),
        status: PaymentStatus.PENDING,
        pgProvider: 'inicis',
        buyerName: order.guestName ?? undefined,
        buyerEmail: order.guestEmail ?? undefined,
        approveToken,
      } as Partial<Payment>);

      return manager.save(Payment, payment);
    });
  }

  /**
   * PENDING 상태이고 특정 시간 이전에 생성된 결제 목록 조회
   */
  findExpiredPending(before: Date): Promise<Payment[]> {
    return this.paymentRepo.find({
      where: {
        status: PaymentStatus.PENDING,
        createdAt: LessThan(before),
      },
    });
  }
}
