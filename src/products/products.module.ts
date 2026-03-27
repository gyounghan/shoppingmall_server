import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';
import { ProductOption } from './entities/product-option.entity';
import { ProductCompatibility } from './entities/product-compatibility.entity';
import { ProductRecommendation } from './entities/product-recommendation.entity';
import { Category } from '../categories/entities/category.entity';
import { Brand } from '../brands/entities/brand.entity';
import { ProductsRepository } from './repositories/products.repository';
import { ProductSeries } from './entities/product-series.entity';
import { ProductCompanionGroup } from './entities/product-companion-group.entity';
import { ProductCompanionItem } from './entities/product-companion-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      Category,
      Brand,
      ProductImage,
      ProductOption,
      ProductCompatibility,
      ProductRecommendation,
      ProductSeries,
      ProductCompanionGroup,
      ProductCompanionItem,
    ]),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsRepository],
  exports: [ProductsService],
})
export class ProductsModule {}
