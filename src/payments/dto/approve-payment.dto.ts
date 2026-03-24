import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class ApprovePaymentDto {
  @IsNotEmpty({ message: '결제 ID는 필수입니다.' })
  @IsString()
  paymentId: string;

  @IsNotEmpty({ message: '승인 토큰은 필수입니다.' })
  @IsString()
  approveToken: string;

  @IsNotEmpty({ message: 'PG 인증 토큰은 필수입니다.' })
  @IsString()
  authToken: string;

  @IsNotEmpty({ message: '타임스탬프는 필수입니다.' })
  @IsString()
  timestamp: string;

  @IsNotEmpty({ message: '가맹점 ID는 필수입니다.' })
  @IsString()
  mid: string;

  @IsNotEmpty({ message: '주문번호는 필수입니다.' })
  @IsString()
  orderNumber: string;

  @IsNumber()
  @Min(1, { message: '결제 금액은 1원 이상이어야 합니다.' })
  price: number;
}
