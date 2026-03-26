import { ApiProperty } from '@nestjs/swagger';
import { WishlistItem } from '../entities/wishlist-item.entity';
import { ProductResponseDto } from '../../products/dto/product-response.dto';

export class WishlistItemResponseDto {
  @ApiProperty({ description: '찜 항목 ID' })
  id: string;

  @ApiProperty({ description: '상품 ID' })
  productId: string;

  @ApiProperty({ description: '상품 정보', type: ProductResponseDto })
  product: ProductResponseDto;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(wishlistItem: WishlistItem) {
    this.id = wishlistItem.id;
    this.productId = wishlistItem.productId;
    this.product = new ProductResponseDto(wishlistItem.product);
    this.createdAt = wishlistItem.createdAt;
    this.updatedAt = wishlistItem.updatedAt;
  }
}
