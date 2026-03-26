import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Faq } from '../entities/faq.entity';

export class FaqResponseDto {
  @ApiProperty({ description: 'FAQ ID' })
  id: string;

  @ApiProperty({ description: '질문' })
  question: string;

  @ApiProperty({ description: '답변' })
  answer: string;

  @ApiPropertyOptional({ description: '카테고리', nullable: true })
  category: string | null;

  @ApiProperty({ description: '정렬 순서' })
  order: number;

  @ApiProperty({ description: '등록일' })
  createdAt: Date;

  constructor(faq: Faq) {
    this.id = faq.id;
    this.question = faq.question;
    this.answer = faq.answer;
    this.category = faq.category;
    this.order = faq.order;
    this.createdAt = faq.createdAt;
  }
}
