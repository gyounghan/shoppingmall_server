import { Injectable, NotFoundException } from '@nestjs/common';
import { FaqsRepository } from './repositories/faqs.repository';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { FaqResponseDto } from './dto/faq-response.dto';

@Injectable()
export class FaqsService {
  constructor(private readonly faqsRepository: FaqsRepository) {}

  async findAll(category?: string): Promise<FaqResponseDto[]> {
    const faqs = await this.faqsRepository.findAll(category);
    return faqs.map((f) => new FaqResponseDto(f));
  }

  async findCategories(): Promise<string[]> {
    return this.faqsRepository.findAllCategories();
  }

  async create(dto: CreateFaqDto): Promise<FaqResponseDto> {
    const faq = this.faqsRepository.create({
      question: dto.question,
      answer: dto.answer,
      category: dto.category ?? null,
      order: dto.order ?? 0,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.faqsRepository.save(faq);
    return new FaqResponseDto(saved);
  }

  async update(id: string, dto: UpdateFaqDto): Promise<FaqResponseDto> {
    const faq = await this.faqsRepository.findById(id);
    if (!faq) throw new NotFoundException(`FAQ를 찾을 수 없습니다. (ID: ${id})`);
    Object.assign(faq, dto);
    const saved = await this.faqsRepository.save(faq);
    return new FaqResponseDto(saved);
  }

  async remove(id: string): Promise<void> {
    const faq = await this.faqsRepository.findById(id);
    if (!faq) throw new NotFoundException(`FAQ를 찾을 수 없습니다. (ID: ${id})`);
    await this.faqsRepository.remove(faq);
  }
}
