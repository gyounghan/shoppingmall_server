import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { PaymentMethod } from '../enums/payment-method.enum';

export class PreparePaymentDto {
  @IsNotEmpty({ message: '주문 ID는 필수입니다.' })
  @IsString()
  orderId: string;

  @IsEnum(PaymentMethod, { message: '올바른 결제 수단을 선택해주세요.' })
  paymentMethod: PaymentMethod;
}
