import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto, SortField } from './dto/query-product.dto';
import {
  ProductResponseDto,
  PaginatedProductResponseDto,
  ProductDetailResponseDto,
} from './dto/product-response.dto';
import { ProductsRepository } from './repositories/products.repository';
import { ProductRecommendation } from './entities/product-recommendation.entity';
import { ProductSeries } from './entities/product-series.entity';
import { Brand } from '../brands/entities/brand.entity';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    @InjectRepository(ProductRecommendation)
    private readonly recRepo: Repository<ProductRecommendation>,
    @InjectRepository(Brand)
    private readonly brandRepo: Repository<Brand>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<ProductResponseDto> {
    const product = this.productsRepository.create({
      ...createProductDto,
      stock: createProductDto.stock ?? 0,
      discountRate: createProductDto.discountRate ?? 0,
      rating: createProductDto.rating ?? 0,
      isActive: createProductDto.isActive ?? true,
    });

    const savedProduct = await this.productsRepository.save(product);
    return new ProductResponseDto(savedProduct);
  }

  async findAll(queryDto: QueryProductDto): Promise<PaginatedProductResponseDto> {
    const { page = 1, take = 20 } = queryDto;
    const [products, total] = await this.productsRepository.findAll(queryDto);
    return new PaginatedProductResponseDto(products, total, page, take);
  }

  async findOne(id: string): Promise<ProductDetailResponseDto> {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new NotFoundException(`제품을 찾을 수 없습니다. (ID: ${id})`);
    }

    await this.productsRepository.incrementViewCount(id);
    product.viewCount += 1;

    // series 관계 로드
    if (product.seriesId) {
      product.series = await this.productsRepository.findSeriesById(product.seriesId);
    }

    const { images, options, compatibility, recommendations, seriesProducts, companionGroups } =
      await this.productsRepository.findRelatedData(id, product);

    return new ProductDetailResponseDto(
      product,
      images,
      options,
      compatibility,
      recommendations,
      seriesProducts,
      companionGroups,
    );
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<ProductResponseDto> {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new NotFoundException(`제품을 찾을 수 없습니다. (ID: ${id})`);
    }

    Object.assign(product, updateProductDto);
    const updatedProduct = await this.productsRepository.save(product);

    return new ProductResponseDto(updatedProduct);
  }

  async remove(id: string): Promise<void> {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new NotFoundException(`제품을 찾을 수 없습니다. (ID: ${id})`);
    }

    product.isActive = false;
    await this.productsRepository.save(product);
  }

  async getTopProducts(
    limit: number = 5,
    sortBy: SortField = SortField.SALES_COUNT,
  ): Promise<ProductResponseDto[]> {
    const products = await this.productsRepository.getTopProducts(limit, sortBy);
    return products.map((product) => new ProductResponseDto(product));
  }

  async getProductsByBrand(
    brandId: string,
    queryDto: QueryProductDto,
  ): Promise<PaginatedProductResponseDto> {
    // slug로 조회한 경우(UUID 아님) → 실제 UUID로 변환
    let resolvedBrandId = brandId;
    if (!brandId.includes('-')) {
      const brand = await this.brandRepo.findOne({ where: { slug: brandId } });
      if (brand) resolvedBrandId = brand.id;
    }
    return this.findAll({ ...queryDto, brandId: resolvedBrandId });
  }

  async getProductsByCategory(
    categoryId: string,
    queryDto: QueryProductDto,
  ): Promise<PaginatedProductResponseDto> {
    return this.findAll({ ...queryDto, categoryId });
  }

  async getProductsByMainCategory(
    mainCategoryId: string,
    queryDto: QueryProductDto,
  ): Promise<PaginatedProductResponseDto> {
    const mainCategory = await this.productsRepository.findMainCategory(mainCategoryId);
    if (!mainCategory) {
      throw new NotFoundException(
        `메인 카테고리를 찾을 수 없습니다. (ID: ${mainCategoryId})`,
      );
    }

    const childCategoryIds = await this.productsRepository.findChildCategoryIds(mainCategoryId);
    const categoryIds = [mainCategoryId, ...childCategoryIds];

    const { page = 1, take = 20 } = queryDto;
    const [products, total] = await this.productsRepository.findAllByCategoryIds(
      categoryIds,
      queryDto,
    );

    return new PaginatedProductResponseDto(products, total, page, take);
  }

  async getRecommendations(productId: string) {
    const recs = await this.recRepo.find({
      where: { productId, isActive: true },
      relations: ['recommendedProduct'],
      order: { order: 'ASC' },
    });
    return recs.map((r) => ({
      id: r.id,
      productId: r.productId,
      recommendedProductId: r.recommendedProductId,
      order: r.order,
      product: r.recommendedProduct
        ? new ProductResponseDto(r.recommendedProduct)
        : null,
    }));
  }

  async addRecommendation(productId: string, recommendedProductId: string) {
    // 양방향 연결
    const existing = await this.recRepo.findOne({
      where: { productId, recommendedProductId },
    });
    if (existing) {
      existing.isActive = true;
      return this.recRepo.save(existing);
    }
    const rec = this.recRepo.create({ productId, recommendedProductId });
    const reverseExisting = await this.recRepo.findOne({
      where: { productId: recommendedProductId, recommendedProductId: productId },
    });
    if (!reverseExisting) {
      const reverse = this.recRepo.create({
        productId: recommendedProductId,
        recommendedProductId: productId,
      });
      await this.recRepo.save(reverse);
    } else {
      reverseExisting.isActive = true;
      await this.recRepo.save(reverseExisting);
    }
    return this.recRepo.save(rec);
  }

  async removeRecommendation(productId: string, recId: string): Promise<void> {
    const rec = await this.recRepo.findOne({ where: { id: recId, productId } });
    if (!rec) return;
    // 양방향 삭제
    await this.recRepo.delete({
      productId: rec.recommendedProductId,
      recommendedProductId: productId,
    });
    await this.recRepo.delete(recId);
  }

  // ─── 시리즈 관리 ──────────────────────────────────────────────────────────

  getAllSeries() {
    return this.productsRepository.findAllSeries();
  }

  async createSeries(name: string, slug?: string): Promise<ProductSeries> {
    const series = this.productsRepository.createSeries({ name, slug: slug ?? null });
    return this.productsRepository.saveSeries(series);
  }

  async deleteSeries(id: string): Promise<void> {
    const series = await this.productsRepository.findSeriesById(id);
    if (!series) throw new NotFoundException(`시리즈를 찾을 수 없습니다. (ID: ${id})`);
    await this.productsRepository.deleteSeries(id);
  }

  async assignSeries(productId: string, seriesId: string | null): Promise<ProductResponseDto> {
    const product = await this.productsRepository.findById(productId);
    if (!product) throw new NotFoundException(`제품을 찾을 수 없습니다. (ID: ${productId})`);
    if (seriesId) {
      const series = await this.productsRepository.findSeriesById(seriesId);
      if (!series) throw new NotFoundException(`시리즈를 찾을 수 없습니다. (ID: ${seriesId})`);
    }
    product.seriesId = seriesId;
    const saved = await this.productsRepository.save(product);
    return new ProductResponseDto(saved);
  }

  // ─── 옵션(모델) 관리 ──────────────────────────────────────────────────────

  getOptions(productId: string) {
    return this.productsRepository.findOptionsByProductId(productId);
  }

  async addOption(productId: string, name: string, price: number, order: number) {
    const product = await this.productsRepository.findById(productId);
    if (!product) throw new NotFoundException(`제품을 찾을 수 없습니다. (ID: ${productId})`);
    const option = this.productsRepository.createOption({ productId, name, price, order, isActive: true });
    return this.productsRepository.saveOption(option);
  }

  async removeOption(productId: string, optionId: string): Promise<void> {
    await this.productsRepository.deleteOption(optionId);
  }

  // ─── 같이 구매 그룹 관리 ──────────────────────────────────────────────────

  getCompanionGroups(productId: string) {
    return this.productsRepository.findCompanionGroups(productId);
  }

  async addCompanionGroup(productId: string, label: string, isRequired: boolean, order: number) {
    const product = await this.productsRepository.findById(productId);
    if (!product) throw new NotFoundException(`제품을 찾을 수 없습니다. (ID: ${productId})`);
    const group = this.productsRepository.createCompanionGroup({ productId, label, isRequired, order });
    return this.productsRepository.saveCompanionGroup(group);
  }

  async updateCompanionGroup(groupId: string, label: string, isRequired: boolean, order: number) {
    const group = await this.productsRepository.findCompanionGroupById(groupId);
    if (!group) throw new NotFoundException(`그룹을 찾을 수 없습니다. (ID: ${groupId})`);
    group.label = label;
    group.isRequired = isRequired;
    group.order = order;
    return this.productsRepository.saveCompanionGroup(group);
  }

  async removeCompanionGroup(productId: string, groupId: string): Promise<void> {
    const group = await this.productsRepository.findCompanionGroupById(groupId);
    if (!group || group.productId !== productId) return;
    await this.productsRepository.deleteCompanionGroup(groupId);
  }

  async addCompanionItem(groupId: string, companionProductId: string, order: number) {
    const group = await this.productsRepository.findCompanionGroupById(groupId);
    if (!group) throw new NotFoundException(`그룹을 찾을 수 없습니다. (ID: ${groupId})`);
    const item = this.productsRepository.createCompanionItem({ groupId, companionProductId, order });
    const saved = await this.productsRepository.saveCompanionItem(item);
    // 저장 후 전체 그룹 재조회
    return this.productsRepository.findCompanionGroupById(groupId);
  }

  async removeCompanionItem(groupId: string, itemId: string): Promise<void> {
    const item = await this.productsRepository.findCompanionItemById(itemId);
    if (!item || item.groupId !== groupId) return;
    await this.productsRepository.deleteCompanionItem(itemId);
  }
}
