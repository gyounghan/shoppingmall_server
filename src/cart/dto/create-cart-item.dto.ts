import { IsUUID, IsInt, Min, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCartItemDto {
  @ApiProperty({ description: '상품 ID', example: 'uuid-string' })
  @IsUUID()
  productId: string;

  @ApiPropertyOptional({ description: '상품 옵션 ID', example: 'uuid-string' })
  @IsOptional()
  @IsUUID()
  optionId?: string;

  @ApiProperty({ description: '수량', example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  quantity: number;
}
