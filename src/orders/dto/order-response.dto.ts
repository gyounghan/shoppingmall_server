import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Order, OrderStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Payment, PaymentStatus } from '../../payments/entities/payment.entity';

export class OrderResponseDto {
  @ApiProperty({ description: '주문 ID' })
  id: string;

  @ApiPropertyOptional({ description: '사용자 ID (회원 주문)' })
  userId?: string;

  @ApiPropertyOptional({ description: '비회원 주문자 이름' })
  guestName?: string;

  @ApiPropertyOptional({ description: '비회원 이메일' })
  guestEmail?: string;

  @ApiPropertyOptional({ description: '비회원 전화번호' })
  guestPhone?: string;

  @ApiProperty({ description: '주문 총액', example: 89000 })
  totalAmount: number;

  @ApiProperty({ description: '주문 상태', enum: OrderStatus })
  status: OrderStatus;

  @ApiProperty({ description: '주문 메모', nullable: true })
  note: string | null;

  @ApiProperty({ description: '주문 상품 목록' })
  items: {
    id: string;
    productId: string;
    optionId: string | null;
    quantity: number;
    unitPrice: number;
  }[];

  @ApiProperty({ description: '결제 정보', nullable: true })
  payment: {
    id: string;
    paymentMethod: string;
    amount: number;
    status: PaymentStatus;
  } | null;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(order: Order, items: OrderItem[], payment: Payment | null) {
    this.id = order.id;
    this.userId = order.userId ?? undefined;
    this.guestName = order.guestName ?? undefined;
    this.guestEmail = order.guestEmail ?? undefined;
    this.guestPhone = order.guestPhone ?? undefined;
    this.totalAmount = Number(order.totalAmount);
    this.status = order.status;
    this.note = order.note;
    this.items = items.map((item) => ({
      id: item.id,
      productId: item.productId,
      optionId: item.optionId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
    }));
    this.payment = payment
      ? {
          id: payment.id,
          paymentMethod: payment.paymentMethod,
          amount: Number(payment.amount),
          status: payment.status,
        }
      : null;
    this.createdAt = order.createdAt;
    this.updatedAt = order.updatedAt;
  }
}
