import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Product, ProductTag } from '../entities/product.entity';
import { ProductImage } from '../entities/product-image.entity';
import { ProductOption } from '../entities/product-option.entity';
import { ProductCompatibility } from '../entities/product-compatibility.entity';
import { ProductRecommendation } from '../entities/product-recommendation.entity';
import { ProductSeries } from '../entities/product-series.entity';
import { ProductCompanionGroup } from '../entities/product-companion-group.entity';

export class ProductResponseDto {
  @ApiProperty({ description: '상품 ID' })
  id: string;

  @ApiProperty({ description: '상품명', example: '바다낚시 릴 3000번' })
  name: string;

  @ApiProperty({ description: '상품 설명', nullable: true })
  description: string | null;

  @ApiProperty({ description: 'HTML 상세 설명', nullable: true })
  htmlDescription: string | null;

  @ApiProperty({ description: '가격', example: 89000 })
  price: number;

  @ApiProperty({ description: '이미지 URL', nullable: true })
  image: string | null;

  @ApiProperty({ description: '상품 태그', enum: ProductTag, nullable: true })
  tag: ProductTag | null;

  @ApiProperty({ description: '브랜드 ID' })
  brandId: string;

  @ApiProperty({ description: '카테고리 ID' })
  categoryId: string;

  @ApiProperty({ description: '재고', example: 100 })
  stock: number;

  @ApiProperty({ description: '할인율', example: 10 })
  discountRate: number;

  @ApiProperty({ description: '평점', example: 4.5 })
  rating: number;

  @ApiProperty({ description: '리뷰 수', example: 0 })
  reviewCount: number;

  @ApiProperty({ description: '조회 수', example: 0 })
  viewCount: number;

  @ApiProperty({ description: '판매 수', example: 0 })
  salesCount: number;

  @ApiProperty({ description: '활성화 여부', example: true })
  isActive: boolean;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(product: Product) {
    this.id = product.id;
    this.name = product.name;
    this.description = product.description;
    this.htmlDescription = product.htmlDescription;
    this.price = Number(product.price);
    this.image = product.image;
    this.tag = product.tag;
    this.brandId = product.brandId;
    this.categoryId = product.categoryId;
    this.stock = product.stock;
    this.discountRate = Number(product.discountRate);
    this.rating = Number(product.rating);
    this.reviewCount = product.reviewCount;
    this.viewCount = product.viewCount;
    this.salesCount = product.salesCount;
    this.isActive = product.isActive;
    this.createdAt = product.createdAt;
    this.updatedAt = product.updatedAt;
  }
}

export class ProductDetailResponseDto extends ProductResponseDto {
  @ApiProperty({ description: '상품 이미지 목록', type: 'array', items: { type: 'object' } })
  images: {
    id: string;
    url: string;
    alt?: string;
    order: number;
  }[];

  @ApiProperty({ description: '상품 옵션 목록', type: 'array', items: { type: 'object' } })
  options: {
    id: string;
    name: string;
    price?: number;
    stock: number;
    order: number;
  }[];

  @ApiProperty({ description: '호환 상품 목록', type: 'array', items: { type: 'object' } })
  compatibilityProducts: {
    id: string;
    product: ProductResponseDto;
    order: number;
  }[];

  @ApiProperty({ description: '추천 상품 목록', type: 'array', items: { type: 'object' } })
  recommendationProducts: {
    id: string;
    product: ProductResponseDto;
    order: number;
  }[];

  @ApiPropertyOptional({ description: '시리즈 정보', nullable: true })
  series: {
    id: string;
    name: string;
    products: { id: string; name: string; price: number; image: string | null }[];
  } | null;

  @ApiProperty({ description: '같이 구매 그룹 목록', type: 'array', items: { type: 'object' } })
  companionGroups: {
    id: string;
    label: string;
    isRequired: boolean;
    order: number;
    items: { id: string; product: ProductResponseDto; order: number }[];
  }[];

  constructor(
    product: Product,
    images: ProductImage[],
    options: ProductOption[],
    compatibilityProducts: ProductCompatibility[],
    recommendationProducts: ProductRecommendation[],
    seriesProducts: Product[] = [],
    companionGroups: ProductCompanionGroup[] = [],
  ) {
    super(product);
    this.images = images.map((img) => ({
      id: img.id,
      url: img.url,
      alt: img.alt,
      order: img.order,
    }));
    this.options = options.map((opt) => ({
      id: opt.id,
      name: opt.name,
      price: opt.price ? Number(opt.price) : undefined,
      stock: opt.stock,
      order: opt.order,
    }));
    this.compatibilityProducts = compatibilityProducts.map((cp) => ({
      id: cp.id,
      product: new ProductResponseDto(cp.compatibleProduct),
      order: cp.order,
    }));
    this.recommendationProducts = recommendationProducts.map((rp) => ({
      id: rp.id,
      product: new ProductResponseDto(rp.recommendedProduct),
      order: rp.order,
    }));

    if (product.seriesId && product.series && seriesProducts.length > 0) {
      this.series = {
        id: product.series.id,
        name: product.series.name,
        products: seriesProducts.map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
          image: p.image,
        })),
      };
    } else {
      this.series = null;
    }

    this.companionGroups = companionGroups.map((g) => ({
      id: g.id,
      label: g.label,
      isRequired: g.isRequired,
      order: g.order,
      items: (g.items ?? []).map((item) => ({
        id: item.id,
        product: new ProductResponseDto(item.companionProduct),
        order: item.order,
      })),
    }));
  }
}

export class PaginatedProductResponseDto {
  @ApiProperty({ description: '상품 목록', type: [ProductResponseDto] })
  data: ProductResponseDto[];

  @ApiProperty({ description: '전체 상품 수', example: 100 })
  total: number;

  @ApiProperty({ description: '현재 페이지', example: 1 })
  page: number;

  @ApiProperty({ description: '페이지당 항목 수', example: 20 })
  take: number;

  @ApiProperty({ description: '전체 페이지 수', example: 5 })
  totalPages: number;

  constructor(
    products: Product[],
    total: number,
    page: number,
    take: number,
  ) {
    this.data = products.map((product) => new ProductResponseDto(product));
    this.total = total;
    this.page = page;
    this.take = take;
    this.totalPages = Math.ceil(total / take);
  }
}
