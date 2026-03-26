import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMethod } from '../enums/payment-method.enum';

export class CreatePaymentDto {
  @ApiProperty({ description: '주문 ID', example: 'uuid-string' })
  @IsNotEmpty({ message: '주문 ID는 필수입니다.' })
  @IsString()
  orderId: string;

  @ApiProperty({ description: '결제 수단', enum: PaymentMethod, example: PaymentMethod.CARD })
  @IsEnum(PaymentMethod, { message: '올바른 결제 수단을 선택해주세요.' })
  paymentMethod: PaymentMethod;

  @ApiProperty({ description: '결제 금액', example: 89000, minimum: 1 })
  @IsNumber()
  @Min(1, { message: '결제 금액은 1원 이상이어야 합니다.' })
  amount: number;

  @ApiPropertyOptional({ description: '결제 메타데이터' })
  @IsOptional()
  meta?: Record<string, unknown>;
}
