import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Review } from '../entities/review.entity';

class ReviewReplyResponseDto {
  @ApiProperty({ description: '답글 ID' })
  id: string;

  @ApiPropertyOptional({ description: '관리자 ID', nullable: true })
  adminId: string | null;

  @ApiProperty({ description: '답글 내용' })
  content: string;

  @ApiProperty({ description: '작성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;
}

export class ReviewResponseDto {
  @ApiProperty({ description: '리뷰 ID' })
  id: string;

  @ApiProperty({ description: '상품 ID' })
  productId: string;

  @ApiProperty({ description: '작성자 ID' })
  userId: string;

  @ApiProperty({ description: '작성자 이름' })
  userName: string;

  @ApiProperty({ description: '평점 (1~5)', example: 5 })
  rating: number;

  @ApiProperty({ description: '리뷰 내용' })
  content: string;

  @ApiPropertyOptional({ description: '관리자 답글', type: ReviewReplyResponseDto, nullable: true })
  reply: ReviewReplyResponseDto | null;

  @ApiProperty({ description: '작성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(review: Review) {
    this.id = review.id;
    this.productId = review.productId;
    this.userId = review.userId;
    this.userName = review.user?.name ?? '탈퇴한 사용자';
    this.rating = review.rating;
    this.content = review.content;
    this.reply = review.reply
      ? {
          id: review.reply.id,
          adminId: review.reply.adminId,
          content: review.reply.content,
          createdAt: review.reply.createdAt,
          updatedAt: review.reply.updatedAt,
        }
      : null;
    this.createdAt = review.createdAt;
    this.updatedAt = review.updatedAt;
  }
}
