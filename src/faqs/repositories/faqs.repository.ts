import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Faq } from '../entities/faq.entity';

@Injectable()
export class FaqsRepository {
  constructor(
    @InjectRepository(Faq)
    private readonly faqRepo: Repository<Faq>,
  ) {}

  create(data: Partial<Faq>): Faq {
    return this.faqRepo.create(data as Faq);
  }

  save(faq: Faq): Promise<Faq> {
    return this.faqRepo.save(faq);
  }

  findAll(category?: string): Promise<Faq[]> {
    const where: any = { isActive: true };
    if (category) where.category = category;
    return this.faqRepo.find({ where, order: { order: 'ASC', createdAt: 'ASC' } });
  }

  findAllCategories(): Promise<string[]> {
    return this.faqRepo
      .createQueryBuilder('f')
      .select('DISTINCT f.category', 'category')
      .where('f.isActive = :active', { active: true })
      .andWhere('f.category IS NOT NULL')
      .getRawMany()
      .then((rows) => rows.map((r) => r.category).filter(Boolean));
  }

  findById(id: string): Promise<Faq | null> {
    return this.faqRepo.findOne({ where: { id } });
  }

  async remove(faq: Faq): Promise<void> {
    await this.faqRepo.remove(faq);
  }
}
