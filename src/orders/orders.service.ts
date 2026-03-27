import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreateOrderDto, CreateGuestOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { PurchasedProductResponseDto } from './dto/purchased-product-response.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { OrdersRepository } from './repositories/orders.repository';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Payment } from '../payments/entities/payment.entity';

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async create(userId: string | null, createDto: CreateOrderDto): Promise<OrderResponseDto> {
    const productIds = createDto.items.map((item) => item.productId);
    const products = await this.ordersRepository.findProductsByIds(productIds);
    const productMap = new Map(products.map((product) => [product.id, product]));

    const orderItemsPayload = createDto.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new NotFoundException(`상품을 찾을 수 없습니다. (ID: ${item.productId})`);
      }
      return {
        productId: item.productId,
        optionId: item.optionId ?? null,
        quantity: item.quantity,
        unitPrice: Number(product.price),
      };
    });

    const totalAmount = orderItemsPayload.reduce(
      (acc, item) => acc + item.unitPrice * item.quantity,
      0,
    );

    const isGuest = userId === null;
    const guestDto = createDto as CreateGuestOrderDto;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const orderEntity = queryRunner.manager.create(Order, {
        userId: isGuest ? null : userId,
        guestName: isGuest ? guestDto.guestName : null,
        guestEmail: isGuest ? guestDto.guestEmail : null,
        guestPhone: isGuest ? guestDto.guestPhone : null,
        totalAmount,
        note: createDto.note ?? null,
        phone: createDto.phone ?? null,
        zipCode: createDto.zipCode ?? null,
        address: createDto.address ?? null,
        addressDetail: createDto.addressDetail ?? null,
      });
      const savedOrder = await queryRunner.manager.save(Order, orderEntity);

      const orderItemEntities = orderItemsPayload.map((item) =>
        queryRunner.manager.create(OrderItem, { orderId: savedOrder.id, ...item }),
      );
      const savedItems = await queryRunner.manager.save(OrderItem, orderItemEntities);

      const paymentEntity = queryRunner.manager.create(Payment, {
        orderId: savedOrder.id,
        paymentMethod: createDto.paymentMethod,
        amount: totalAmount,
      });
      const savedPayment = await queryRunner.manager.save(Payment, paymentEntity);

      await queryRunner.commitTransaction();

      return new OrderResponseDto(savedOrder, savedItems, savedPayment);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async findByGuestOrderId(orderId: string, email: string): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findGuestOrder(orderId, email);
    if (!order) {
      throw new NotFoundException('주문을 찾을 수 없거나 이메일이 일치하지 않습니다.');
    }

    const [items, payment] = await Promise.all([
      this.ordersRepository.findItemsByOrderId(orderId),
      this.ordersRepository.findPaymentByOrderId(orderId),
    ]);

    if (!payment) {
      throw new NotFoundException(`결제 정보를 찾을 수 없습니다.`);
    }

    return new OrderResponseDto(order, items, payment);
  }

  async findAll(query: QueryOrderDto): Promise<PaginatedResponseDto<OrderResponseDto>> {
    const [orders, total] = await this.ordersRepository.findAll(query);
    const page = query.page ?? 1;
    const take = query.take ?? 20;

    const orderIds = orders.map((o) => o.id);
    const [allItems, allPayments] = await Promise.all([
      this.ordersRepository.findItemsByOrderIds(orderIds),
      this.ordersRepository.findPaymentsByOrderIds(orderIds),
    ]);

    const data = orders.map((order) => {
      const items = allItems.filter((i) => i.orderId === order.id);
      const payment = allPayments.find((p) => p.orderId === order.id) ?? null;
      return new OrderResponseDto(order, items, payment);
    });

    return new PaginatedResponseDto(data, total, page, take);
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findById(id);
    if (!order) {
      throw new NotFoundException(`주문을 찾을 수 없습니다. (ID: ${id})`);
    }

    const [updated, items, payment] = await Promise.all([
      this.ordersRepository.updateStatus(id, dto.status),
      this.ordersRepository.findItemsByOrderId(id),
      this.ordersRepository.findPaymentByOrderId(id),
    ]);

    return new OrderResponseDto(updated, items, payment);
  }

  async findPurchasedProducts(
    userId: string,
    page: number,
    take: number,
  ): Promise<PaginatedResponseDto<PurchasedProductResponseDto>> {
    const { products, total } = await this.ordersRepository.findPurchasedProductsByUser(userId, page, take);
    return new PaginatedResponseDto(products, total, page, take);
  }

  async findMine(userId: string): Promise<OrderResponseDto[]> {
    const orders = await this.ordersRepository.findOrdersByUser(userId);

    const orderIds = orders.map((o) => o.id);
    const [allItems, allPayments] = await Promise.all([
      this.ordersRepository.findItemsByOrderIds(orderIds),
      this.ordersRepository.findPaymentsByOrderIds(orderIds),
    ]);

    return orders.map((order) => {
      const items = allItems.filter((i) => i.orderId === order.id);
      const payment = allPayments.find((p) => p.orderId === order.id) ?? null;
      if (!payment) {
        throw new NotFoundException(`결제 정보를 찾을 수 없습니다. (orderId: ${order.id})`);
      }
      return new OrderResponseDto(order, items, payment);
    });
  }
}
