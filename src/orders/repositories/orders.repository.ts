import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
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

  findItemsByOrderId(orderId: string): Promise<OrderItem[]> {
    return this.orderItemRepo.find({ where: { orderId } });
  }

  findPaymentByOrderId(orderId: string): Promise<Payment | null> {
    return this.paymentRepo.findOne({ where: { orderId } });
  }

  findAll(query: QueryOrderDto): Promise<[Order[], number]> {
    const { page = 1, take = 20, status, userId } = query;
    const where: Record<string, unknown> = {};
    if (status) where['status'] = status;
    if (userId) where['userId'] = userId;

    return this.orderRepo.findAndCount({
      where: where as any,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * take,
      take,
    });
  }

  findById(id: string): Promise<Order | null> {
    return this.orderRepo.findOne({ where: { id } });
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    await this.orderRepo.update(id, { status });
    return this.orderRepo.findOne({ where: { id } }) as Promise<Order>;
  }
}
