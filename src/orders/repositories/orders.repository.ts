import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, IsNull, Repository } from 'typeorm';
import { Order, OrderStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Payment } from '../../payments/entities/payment.entity';
import { Product } from '../../products/entities/product.entity';
import { QueryOrderDto } from '../dto/query-order.dto';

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

  findProductsByIds(productIds: string[]): Promise<Product[]> {
    return this.productRepo.find({ where: { id: In(productIds), isActive: true } });
  }

  createOrder(data: Partial<Order>): Order {
    return this.orderRepo.create(data as Order);
  }

  saveOrder(order: Order): Promise<Order> {
    return this.orderRepo.save(order);
  }

  createOrderItem(data: Partial<OrderItem>): OrderItem {
    return this.orderItemRepo.create(data as OrderItem);
  }

  saveOrderItems(items: OrderItem[]): Promise<OrderItem[]> {
    return this.orderItemRepo.save(items);
  }

  createPayment(data: Partial<Payment>): Payment {
    return this.paymentRepo.create(data as Payment);
  }

  savePayment(payment: Payment): Promise<Payment> {
    return this.paymentRepo.save(payment);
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

  findById(id: string): Promise<Order | null> {
    return this.orderRepo.findOne({ where: { id } });
  }

  findItemsByOrderId(orderId: string): Promise<OrderItem[]> {
    return this.orderItemRepo.find({ where: { orderId } });
  }

  findPaymentByOrderId(orderId: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { orderId } });
  }

  /** 여러 주문의 아이템을 한 번에 조회 (N+1 방지) */
  findItemsByOrderIds(orderIds: string[]): Promise<OrderItem[]> {
    if (orderIds.length === 0) return Promise.resolve([]);
    return this.orderItemRepo.find({ where: { orderId: In(orderIds) } });
  }

  /** 여러 주문의 결제 정보를 한 번에 조회 (N+1 방지) */
  findPaymentsByOrderIds(orderIds: string[]): Promise<Payment[]> {
    if (orderIds.length === 0) return Promise.resolve([]);
    return this.paymentRepo.find({ where: { orderId: In(orderIds) } });
  }

  findAll(query: QueryOrderDto): Promise<[Order[], number]> {
    const { page = 1, take = 20, status, userId } = query;
    const where: FindOptionsWhere<Order> = {};
    if (status) where.status = status;
    if (userId) where.userId = userId;

    return this.orderRepo.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * take,
      take,
    });
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    await this.orderRepo.update(id, { status });
    return this.orderRepo.findOne({ where: { id } }) as Promise<Order>;
  }

  async findPurchasedProductsByUser(
    userId: string,
    page: number,
    take: number,
  ): Promise<{ products: (Product & { purchasedAt: Date })[]; total: number }> {
    const qb = this.productRepo
      .createQueryBuilder('p')
      .innerJoin('order_items', 'oi', 'oi.productId = p.id')
      .innerJoin('orders', 'o', 'o.id = oi.orderId')
      .where('o.userId = :userId', { userId })
      .andWhere('o.status = :status', { status: OrderStatus.PAID })
      .select([
        'p.id AS id',
        'p.name AS name',
        'p.image AS image',
        'p.price AS price',
        'MAX(o.createdAt) AS purchasedAt',
      ])
      .groupBy('p.id')
      .orderBy('purchasedAt', 'DESC');

    const total = await qb.getCount();
    const rows = await qb
      .offset((page - 1) * take)
      .limit(take)
      .getRawMany();

    const products = rows.map((row) => ({
      id: row.id,
      name: row.name,
      image: row.image,
      price: Number(row.price),
      purchasedAt: row.purchasedAt,
    })) as (Product & { purchasedAt: Date })[];

    return { products, total };
  }
}
