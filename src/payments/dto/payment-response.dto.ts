import { ApiProperty } from '@nestjs/swagger';
import { Payment, PaymentStatus } from '../entities/payment.entity';
import { PaymentMethod } from '../enums/payment-method.enum';

export class PaymentResponseDto {
  @ApiProperty({ description: '결제 ID' })
  id: string;

  @ApiProperty({ description: '주문 ID' })
  orderId: string;

  @ApiProperty({ description: '결제 수단', enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @ApiProperty({ description: '결제 금액', example: 89000 })
  amount: number;

  @ApiProperty({ description: '결제 상태', enum: PaymentStatus })
  status: PaymentStatus;

  @ApiProperty({ description: '결제 메타데이터', nullable: true })
  meta: Record<string, unknown> | null;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(payment: Payment) {
    this.id = payment.id;
    this.orderId = payment.orderId;
    this.paymentMethod = payment.paymentMethod as PaymentMethod;
    this.amount = Number(payment.amount);
    this.status = payment.status;
    this.meta = payment.meta;
    this.createdAt = payment.createdAt;
    this.updatedAt = payment.updatedAt;
  }
}
