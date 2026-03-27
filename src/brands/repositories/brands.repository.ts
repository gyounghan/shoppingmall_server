import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Like, Repository } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { Brand } from '../entities/brand.entity';
import { Product } from '../../products/entities/product.entity';
import { QueryBrandDto } from '../dto/query-brand.dto';

@Injectable()
export class BrandsRepository {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepo: Repository<Brand>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  create(data: Partial<Brand>): Brand {
    return this.brandRepo.create(data as Brand);
  }

  save(brand: Brand): Promise<Brand> {
    return this.brandRepo.save(brand);
  }

  findBySlug(slug: string): Promise<Brand | null> {
    return this.brandRepo.findOne({ where: { slug } });
  }

  findByIdOrSlug(idOrSlug: string): Promise<Brand | null> {
    return this.brandRepo.findOne({
      where: [{ id: idOrSlug }, { slug: idOrSlug }],
    });
  }

  findAll(queryDto: QueryBrandDto): Promise<Brand[]> {
    const { search, isActive } = queryDto;
    const where: Record<string, unknown> = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }
    if (search) {
      where.name = Like(`%${search}%`);
    }

    return this.brandRepo.find({ where, order: { name: 'ASC' } });
  }

  async findAllWithProductCounts(queryDto: QueryBrandDto): Promise<Brand[]> {
    const brands = await this.findAll(queryDto);

    if (brands.length === 0) {
      return brands;
    }

    const countRows: { brandId: string; cnt: string }[] = await this.dataSource
      .getRepository(Product)
      .createQueryBuilder('p')
      .select('p.brandId', 'brandId')
      .addSelect('COUNT(*)', 'cnt')
      .where('p.isActive = :isActive', { isActive: true })
      .groupBy('p.brandId')
      .getRawMany();

    const countMap = new Map<string, number>(
      countRows.map((row) => [row.brandId, Number(row.cnt)]),
    );

    return brands.map((brand) => {
      brand.productCount = countMap.get(brand.id) ?? 0;
      return brand;
    });
  }

  countActiveProductsForBrand(brandId: string): Promise<number> {
    return this.dataSource
      .getRepository(Product)
      .count({ where: { brandId, isActive: true } });
  }
}
