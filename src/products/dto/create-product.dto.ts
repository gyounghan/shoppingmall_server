import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsBoolean,
  Min,
  Max,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductTag } from '../entities/product.entity';

export class CreateProductDto {
  @ApiProperty({ description: '상품명', example: '바다낚시 릴 3000번' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: '상품 설명', example: '고성능 바다낚시용 릴' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'HTML 형식 상품 상세 설명' })
  @IsString()
  @IsOptional()
  htmlDescription?: string;

  @ApiProperty({ description: '상품 가격', example: 89000, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ description: '상품 이미지 URL', example: 'https://example.com/image.jpg' })
  @IsString()
  @IsUrl()
  @IsOptional()
  image?: string;

  @ApiPropertyOptional({ description: '상품 태그', enum: ProductTag, example: ProductTag.NEW })
  @IsEnum(ProductTag)
  @IsOptional()
  tag?: ProductTag;

  @ApiProperty({ description: '브랜드 ID', example: 'uuid-string' })
  @IsString()
  brandId: string;

  @ApiProperty({ description: '카테고리 ID', example: 'uuid-string' })
  @IsString()
  categoryId: string;

  @ApiPropertyOptional({ description: '재고 수량', example: 100, minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  stock?: number;

  @ApiPropertyOptional({ description: '할인율 (%)', example: 10, minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  discountRate?: number;

  @ApiPropertyOptional({ description: '평점', example: 4.5, minimum: 0, maximum: 5 })
  @IsNumber()
  @Min(0)
  @Max(5)
  @IsOptional()
  rating?: number;

  @ApiPropertyOptional({ description: '활성화 여부', example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
