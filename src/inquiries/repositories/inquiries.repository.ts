import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductInquiry } from '../entities/product-inquiry.entity';
import { ProductInquiryAnswer } from '../entities/product-inquiry-answer.entity';
import { QueryInquiryDto } from '../dto/query-inquiry.dto';

@Injectable()
export class InquiriesRepository {
  constructor(
    @InjectRepository(ProductInquiry)
    private readonly inquiryRepo: Repository<ProductInquiry>,
    @InjectRepository(ProductInquiryAnswer)
    private readonly answerRepo: Repository<ProductInquiryAnswer>,
  ) {}

  create(data: Partial<ProductInquiry>): ProductInquiry {
    return this.inquiryRepo.create(data as ProductInquiry);
  }

  save(inquiry: ProductInquiry): Promise<ProductInquiry> {
    return this.inquiryRepo.save(inquiry);
  }

  findByProduct(productId: string, query: QueryInquiryDto): Promise<[ProductInquiry[], number]> {
    const { page = 1, take = 10 } = query;
    return this.inquiryRepo.findAndCount({
      where: { productId },
      relations: ['user', 'answer'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * take,
      take,
    });
  }

  findById(id: string): Promise<ProductInquiry | null> {
    return this.inquiryRepo.findOne({ where: { id }, relations: ['user', 'answer'] });
  }

  findByUser(userId: string): Promise<ProductInquiry[]> {
    return this.inquiryRepo.find({
      where: { userId },
      relations: ['user', 'answer'],
      order: { createdAt: 'DESC' },
    });
  }

  findAll(keyword: string | undefined, page: number, take: number): Promise<[ProductInquiry[], number]> {
    const qb = this.inquiryRepo
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.user', 'user')
      .leftJoinAndSelect('i.answer', 'answer')
      .orderBy('i.createdAt', 'DESC')
      .skip((page - 1) * take)
      .take(take);

    if (keyword) {
      qb.where('(i.title LIKE :kw OR i.content LIKE :kw)', { kw: `%${keyword}%` });
    }

    return qb.getManyAndCount();
  }

  remove(inquiry: ProductInquiry): Promise<ProductInquiry> {
    return this.inquiryRepo.remove(inquiry);
  }

  // ─── Answer ──────────────────────────────────────────────────────────────

  createAnswer(data: Partial<ProductInquiryAnswer>): ProductInquiryAnswer {
    return this.answerRepo.create(data as ProductInquiryAnswer);
  }

  saveAnswer(answer: ProductInquiryAnswer): Promise<ProductInquiryAnswer> {
    return this.answerRepo.save(answer);
  }

  findAnswerByInquiryId(inquiryId: string): Promise<ProductInquiryAnswer | null> {
    return this.answerRepo.findOne({ where: { inquiryId } });
  }

  removeAnswer(answer: ProductInquiryAnswer): Promise<ProductInquiryAnswer> {
    return this.answerRepo.remove(answer);
  }
}
