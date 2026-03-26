import { ApiProperty } from '@nestjs/swagger';
import { FeaturedProduct } from '../entities/featured-product.entity';
import { ProductResponseDto } from '../../products/dto/product-response.dto';

export class FeaturedProductResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  productId: string;

  @ApiProperty()
  order: number;

  @ApiProperty({ type: ProductResponseDto })
  product: ProductResponseDto;

  @ApiProperty()
  createdAt: Date;

  constructor(featured: FeaturedProduct) {
    this.id = featured.id;
    this.productId = featured.productId;
    this.order = featured.order;
    this.product = new ProductResponseDto(featured.product);
    this.createdAt = featured.createdAt;
  }
}
