import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FeaturedProduct } from './entities/featured-product.entity';
import { CreateFeaturedProductDto } from './dto/create-featured-product.dto';
import { ReorderFeaturedProductsDto } from './dto/reorder-featured-products.dto';
import { FeaturedProductResponseDto } from './dto/featured-product-response.dto';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class FeaturedProductsService {
  static readonly MAX_FEATURED = 5;

  constructor(
    @InjectRepository(FeaturedProduct)
    private readonly featuredRepo: Repository<FeaturedProduct>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async findAll(): Promise<FeaturedProductResponseDto[]> {
    const list = await this.featuredRepo.find({ order: { order: 'ASC', createdAt: 'ASC' } });
    return list.map(f => new FeaturedProductResponseDto(f));
  }

  async create(dto: CreateFeaturedProductDto): Promise<FeaturedProductResponseDto> {
    const count = await this.featuredRepo.count();
    if (count >= FeaturedProductsService.MAX_FEATURED) {
      throw new BadRequestException(`소개 장비는 최대 ${FeaturedProductsService.MAX_FEATURED}개까지 등록할 수 있습니다.`);
    }

    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('상품을 찾을 수 없습니다.');

    const existing = await this.featuredRepo.findOne({ where: { productId: dto.productId } });
    if (existing) throw new BadRequestException('이미 등록된 상품입니다.');

    const maxOrder = (await this.featuredRepo.maximum('order')) ?? -1;
    const featured = this.featuredRepo.create({ productId: dto.productId, order: (maxOrder as number) + 1 });
    const saved = await this.featuredRepo.save(featured);
    const loaded = await this.featuredRepo.findOne({ where: { id: saved.id } });
    return new FeaturedProductResponseDto(loaded!);
  }

  async remove(id: string): Promise<void> {
    const featured = await this.featuredRepo.findOne({ where: { id } });
    if (!featured) throw new NotFoundException('소개 장비를 찾을 수 없습니다.');
    await this.featuredRepo.remove(featured);
  }

  async reorder(dto: ReorderFeaturedProductsDto): Promise<FeaturedProductResponseDto[]> {
    const items = await this.featuredRepo.findByIds(dto.ids);
    if (items.length !== dto.ids.length) throw new BadRequestException('유효하지 않은 ID가 포함되어 있습니다.');

    const updates = dto.ids.map((id, index) => {
      const item = items.find(i => i.id === id)!;
      item.order = index;
      return item;
    });
    await this.featuredRepo.save(updates);
    return this.findAll();
  }
}
