import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateOrderDto, CreateGuestOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { OrdersRepository } from './repositories/orders.repository';
import {
  OrderNotFoundException,
  ProductNotFoundException,
} from '../common/exceptions';
import { generateOrderNumber } from '../payments/services/inicis-crypto.util';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * 주문 생성
   *
   * 트랜잭션을 사용하는 이유:
   * Order → OrderItem 두 테이블에 순차적으로 저장합니다.
   * 중간에 실패하면 이전 저장 내역이 자동으로 롤백되어 데이터 정합성을 보장합니다.
   *
   * Payment는 /payments/prepare에서 별도 생성합니다.
   */
  async create(userId: string | null, createDto: CreateOrderDto): Promise<OrderResponseDto> {
    const productIds = createDto.items.map((item) => item.productId);
    const products = await this.ordersRepository.findProductsByIds(productIds);
    const productMap = new Map(products.map((product) => [product.id, product]));

    const orderItemsPayload = createDto.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new ProductNotFoundException(item.productId);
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
    const orderNumber = generateOrderNumber();

    this.logger.log(`주문 생성 시작 - userId: ${userId ?? 'guest'}, items: ${createDto.items.length}`);

    const result = await this.dataSource.transaction(async (manager) => {
      const savedOrder = await this.ordersRepository.saveOrderTx(manager, {
        orderNumber,
        userId: isGuest ? null : userId,
        guestName: isGuest ? guestDto.guestName : null,
        guestEmail: isGuest ? guestDto.guestEmail : null,
        guestPhone: isGuest ? guestDto.guestPhone : null,
        recipientName: createDto.recipientName ?? null,
        recipientPhone: createDto.recipientPhone ?? null,
        postalCode: createDto.postalCode ?? null,
        address: createDto.address ?? null,
        addressDetail: createDto.addressDetail ?? null,
        totalAmount,
        note: createDto.note ?? null,
      });

      const savedItems = await this.ordersRepository.saveOrderItemsTx(
        manager,
        orderItemsPayload.map((item) => ({ orderId: savedOrder.id, ...item })),
      );

      return new OrderResponseDto(savedOrder, savedItems);
    });

    this.logger.log(`주문 생성 완료 - orderId: ${result.id}, orderNumber: ${orderNumber}`);
    return result;
  }

  async findByGuestOrderId(orderId: string, email: string): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findGuestOrder(orderId, email);
    if (!order) {
      throw new OrderNotFoundException(orderId);
    }

    const [items, payment] = await Promise.all([
      this.ordersRepository.findItemsByOrderId(orderId),
      this.ordersRepository.findPaymentByOrderId(orderId),
    ]);

    return new OrderResponseDto(order, items, payment);
  }

  async findMine(userId: string): Promise<OrderResponseDto[]> {
    const orders = await this.ordersRepository.findOrdersByUser(userId);

    return Promise.all(
      orders.map(async (order) => {
        const [items, payment] = await Promise.all([
          this.ordersRepository.findItemsByOrderId(order.id),
          this.ordersRepository.findPaymentByOrderId(order.id),
        ]);
        return new OrderResponseDto(order, items, payment);
      }),
    );
  }
}
