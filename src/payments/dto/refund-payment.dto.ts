import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class RefundPaymentDto {
  @IsNotEmpty({ message: '환불 사유는 필수입니다.' })
  @IsString()
  reason: string;

  @IsOptional()
  @IsNumber()
  @Min(1, { message: '부분환불 금액은 1원 이상이어야 합니다.' })
  refundAmount?: number;
}
