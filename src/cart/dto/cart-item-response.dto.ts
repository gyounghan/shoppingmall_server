import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CartItem } from '../entities/cart-item.entity';
import { ProductResponseDto } from '../../products/dto/product-response.dto';

export class CartItemResponseDto {
  @ApiProperty({ description: '장바구니 항목 ID' })
  id: string;

  @ApiProperty({ description: '상품 ID' })
  productId: string;

  @ApiProperty({ description: '상품 정보', type: ProductResponseDto })
  product: ProductResponseDto;

  @ApiProperty({ description: '옵션 ID', nullable: true })
  optionId: string | null;

  @ApiPropertyOptional({ description: '옵션 정보' })
  option?: {
    id: string;
    name: string;
    price?: number;
  };

  @ApiProperty({ description: '수량', example: 1 })
  quantity: number;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(cartItem: CartItem) {
    this.id = cartItem.id;
    this.productId = cartItem.productId;
    this.product = new ProductResponseDto(cartItem.product);
    this.optionId = cartItem.optionId;
    if (cartItem.option) {
      this.option = {
        id: cartItem.option.id,
        name: cartItem.option.name,
        price: cartItem.option.price ? Number(cartItem.option.price) : undefined,
      };
    }
    this.quantity = cartItem.quantity;
    this.createdAt = cartItem.createdAt;
    this.updatedAt = cartItem.updatedAt;
  }
}
