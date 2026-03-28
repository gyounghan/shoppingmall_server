import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductInquiry } from '../entities/product-inquiry.entity';

class InquiryAnswerResponseDto {
  @ApiProperty({ description: '답변 ID' })
  id: string;

  @ApiPropertyOptional({ description: '관리자 ID', nullable: true })
  adminId: string | null;

  @ApiProperty({ description: '답변 내용' })
  content: string;

  @ApiProperty({ description: '작성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;
}

export class InquiryResponseDto {
  @ApiProperty({ description: '문의 ID' })
  id: string;

  @ApiPropertyOptional({ description: '상품 ID (일반 문의의 경우 null)', nullable: true })
  productId: string | null;

  @ApiProperty({ description: '작성자 ID' })
  userId: string;

  @ApiProperty({ description: '작성자 이름' })
  userName: string;

  @ApiProperty({ description: '문의 제목' })
  title: string;

  @ApiProperty({ description: '문의 내용' })
  content: string;

  @ApiProperty({ description: '답변 여부' })
  isAnswered: boolean;

  @ApiPropertyOptional({ description: '관리자 답변', type: InquiryAnswerResponseDto, nullable: true })
  answer: InquiryAnswerResponseDto | null;

  @ApiProperty({ description: '작성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(inquiry: ProductInquiry) {
    this.id = inquiry.id;
    this.productId = inquiry.productId;
    this.userId = inquiry.userId;
    this.userName = inquiry.user?.name ?? '탈퇴한 사용자';
    this.title = inquiry.title;
    this.content = inquiry.content;
    this.isAnswered = !!inquiry.answer;
    this.answer = inquiry.answer
      ? {
          id: inquiry.answer.id,
          adminId: inquiry.answer.adminId,
          content: inquiry.answer.content,
          createdAt: inquiry.answer.createdAt,
          updatedAt: inquiry.answer.updatedAt,
        }
      : null;
    this.createdAt = inquiry.createdAt;
    this.updatedAt = inquiry.updatedAt;
  }
}
