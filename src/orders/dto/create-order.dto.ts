import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CreateOrderItemDto {
  @ApiProperty({ description: '상품 ID', example: 'uuid-string' })
  @IsString()
  productId: string;

  @ApiPropertyOptional({ description: '상품 옵션 ID', example: 'uuid-string' })
  @IsOptional()
  @IsString()
  optionId?: string;

  @ApiProperty({ description: '주문 수량', example: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ description: '주문 상품 목록', type: [CreateOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @ApiProperty({ description: '결제 수단', example: 'CARD' })
  @IsString()
  paymentMethod: string;

  @ApiPropertyOptional({ description: '주문 메모', example: '빠른 배송 부탁드립니다', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;

  @ApiPropertyOptional({ description: '연락처 전화번호', example: '010-1234-5678', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ description: '우편번호', example: '06234', maxLength: 14 })
  @IsOptional()
  @IsString()
  @MaxLength(14)
  zipCode?: string;

  @ApiPropertyOptional({ description: '배송 주소', example: '서울시 강남구 테헤란로 123', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @ApiPropertyOptional({ description: '배송 상세 주소', example: '101동 202호', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  addressDetail?: string;
}

export class CreateGuestOrderDto extends CreateOrderDto {
  @ApiProperty({ description: '비회원 주문자 이름', example: '홍길동', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  guestName: string;

  @ApiProperty({ description: '비회원 이메일', example: 'guest@example.com', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  guestEmail: string;

  @ApiPropertyOptional({ description: '비회원 전화번호', example: '010-1234-5678', maxLength: 20 })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  guestPhone?: string;
}

export { CreateOrderItemDto };
