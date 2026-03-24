import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, IsNull, Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Payment } from '../../payments/entities/payment.entity';
import { Product } from '../../products/entities/product.entity';

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  // ─────────────────────────────────────────────────────────────
  // 트랜잭션용 메서드 (EntityManager를 외부에서 주입받음)
  // Service의 DataSource.transaction() 블록 안에서만 사용
  // ─────────────────────────────────────────────────────────────

  async saveOrderTx(manager: EntityManager, data: Partial<Order>): Promise<Order> {
    const order = manager.create(Order, data as Order);
    return manager.save(Order, order);
  }

  async saveOrderItemsTx(
    manager: EntityManager,
    items: Partial<OrderItem>[],
  ): Promise<OrderItem[]> {
    const orderItems = items.map((item) => manager.create(OrderItem, item as OrderItem));
    return manager.save(OrderItem, orderItems);
  }

  // ─────────────────────────────────────────────────────────────
  // 일반 조회 메서드 (트랜잭션 불필요)
  // ─────────────────────────────────────────────────────────────

  findProductsByIds(productIds: string[]): Promise<Product[]> {
    return this.productRepo.find({ where: { id: In(productIds), isActive: true } });
  }

  findGuestOrder(orderId: string, guestEmail: string): Promise<Order | null> {
    return this.orderRepo.findOne({
      where: { id: orderId, userId: IsNull(), guestEmail },
    });
  }

  findOrdersByUser(userId: string): Promise<Order[]> {
    return this.orderRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  findItemsByOrderId(orderId: string): Promise<OrderItem[]> {
    return this.orderItemRepo.find({ where: { orderId } });
  }

  findPaymentByOrderId(orderId: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { orderId } });
  }
}
