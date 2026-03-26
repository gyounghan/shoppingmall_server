import { ApiProperty } from '@nestjs/swagger';

export class PurchasedProductResponseDto {
  @ApiProperty({ description: '제품 ID' })
  id: string;

  @ApiProperty({ description: '제품명' })
  name: string;

  @ApiProperty({ description: '제품 이미지 URL', nullable: true })
  image: string | null;

  @ApiProperty({ description: '제품 가격' })
  price: number;

  @ApiProperty({ description: '가장 최근 구매일' })
  purchasedAt: Date;
}
