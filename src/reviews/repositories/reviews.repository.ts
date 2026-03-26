import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from '../entities/review.entity';
import { ReviewReply } from '../entities/review-reply.entity';
import { QueryReviewDto } from '../dto/query-review.dto';

@Injectable()
export class ReviewsRepository {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(ReviewReply)
    private readonly replyRepo: Repository<ReviewReply>,
  ) {}

  /** 구매 이력 확인: 해당 유저가 해당 상품이 포함된 PAID 주문을 보유하는지 */
  async hasPurchased(userId: string, productId: string): Promise<boolean> {
    const count = await this.reviewRepo.manager
      .createQueryBuilder()
      .select('1')
      .from('order_items', 'oi')
      .innerJoin('orders', 'o', 'o.id = oi.orderId')
      .where('o.userId = :userId', { userId })
      .andWhere('oi.productId = :productId', { productId })
      .andWhere("o.status = 'PAID'")
      .getCount();
    return count > 0;
  }

  /** 이미 리뷰를 작성했는지 확인 */
  findByUserAndProduct(userId: string, productId: string): Promise<Review | null> {
    return this.reviewRepo.findOne({ where: { userId, productId } });
  }

  create(data: Partial<Review>): Review {
    return this.reviewRepo.create(data as Review);
  }

  save(review: Review): Promise<Review> {
    return this.reviewRepo.save(review);
  }

  findByProduct(productId: string, query: QueryReviewDto): Promise<[Review[], number]> {
    const { page = 1, take = 10 } = query;
    return this.reviewRepo.findAndCount({
      where: { productId },
      relations: ['user', 'reply'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * take,
      take,
    });
  }

  findById(id: string): Promise<Review | null> {
    return this.reviewRepo.findOne({ where: { id }, relations: ['user', 'reply'] });
  }

  findByUser(userId: string): Promise<Review[]> {
    return this.reviewRepo.find({
      where: { userId },
      relations: ['user', 'reply'],
      order: { createdAt: 'DESC' },
    });
  }

  remove(review: Review): Promise<Review> {
    return this.reviewRepo.remove(review);
  }

  /** 상품의 평균 평점 계산 */
  async calcAverageRating(productId: string): Promise<{ avg: number; count: number }> {
    const result = await this.reviewRepo
      .createQueryBuilder('r')
      .select('AVG(r.rating)', 'avg')
      .addSelect('COUNT(r.id)', 'count')
      .where('r.productId = :productId', { productId })
      .getRawOne();
    return {
      avg: parseFloat(result.avg ?? '0'),
      count: parseInt(result.count ?? '0', 10),
    };
  }

  // ─── Reply ───────────────────────────────────────────────────────────────

  createReply(data: Partial<ReviewReply>): ReviewReply {
    return this.replyRepo.create(data as ReviewReply);
  }

  saveReply(reply: ReviewReply): Promise<ReviewReply> {
    return this.replyRepo.save(reply);
  }

  findReplyByReviewId(reviewId: string): Promise<ReviewReply | null> {
    return this.replyRepo.findOne({ where: { reviewId } });
  }

  removeReply(reply: ReviewReply): Promise<ReviewReply> {
    return this.replyRepo.remove(reply);
  }
}
