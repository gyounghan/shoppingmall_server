import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateFeaturedProductDto {
  @ApiProperty({ description: '상품 ID' })
  @IsNotEmpty()
  @IsString()
  productId: string;
}
