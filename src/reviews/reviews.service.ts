import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewsRepository } from './repositories/reviews.repository';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { CreateReviewReplyDto } from './dto/create-review-reply.dto';
import { ReviewResponseDto } from './dto/review-response.dto';
import { QueryReviewDto } from './dto/query-review.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { Product } from '../products/entities/product.entity';
import { UserRole } from '../auth/entities/user.entity';

@Injectable()
export class ReviewsService {
  constructor(
    private readonly reviewsRepository: ReviewsRepository,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async create(
    productId: string,
    userId: string,
    dto: CreateReviewDto,
  ): Promise<ReviewResponseDto> {
    const product = await this.productRepo.findOne({ where: { id: productId, isActive: true } });
    if (!product) {
      throw new NotFoundException('상품을 찾을 수 없습니다.');
    }

    const purchased = await this.reviewsRepository.hasPurchased(userId, productId);
    if (!purchased) {
      throw new ForbiddenException('해당 상품을 구매한 회원만 리뷰를 작성할 수 있습니다.');
    }

    const existing = await this.reviewsRepository.findByUserAndProduct(userId, productId);
    if (existing) {
      throw new BadRequestException('이미 해당 상품에 리뷰를 작성하셨습니다.');
    }

    const review = this.reviewsRepository.create({ productId, userId, rating: dto.rating, content: dto.content });
    const saved = await this.reviewsRepository.save(review);

    await this.syncProductRating(productId);

    const full = await this.reviewsRepository.findById(saved.id);
    if (!full) throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    return new ReviewResponseDto(full);
  }

  async findByProduct(
    productId: string,
    query: QueryReviewDto,
  ): Promise<PaginatedResponseDto<ReviewResponseDto>> {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('상품을 찾을 수 없습니다.');
    }

    const [reviews, total] = await this.reviewsRepository.findByProduct(productId, query);
    const data = reviews.map((r) => new ReviewResponseDto(r));
    return new PaginatedResponseDto(data, total, query.page ?? 1, query.take ?? 10);
  }

  async findMine(userId: string): Promise<ReviewResponseDto[]> {
    const reviews = await this.reviewsRepository.findByUser(userId);
    return reviews.map((r) => new ReviewResponseDto(r));
  }

  async update(
    productId: string,
    reviewId: string,
    userId: string,
    dto: UpdateReviewDto,
  ): Promise<ReviewResponseDto> {
    const review = await this.reviewsRepository.findById(reviewId);
    if (!review || review.productId !== productId) {
      throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    }
    if (review.userId !== userId) {
      throw new ForbiddenException('본인의 리뷰만 수정할 수 있습니다.');
    }

    if (dto.rating !== undefined) review.rating = dto.rating;
    if (dto.content !== undefined) review.content = dto.content;

    const saved = await this.reviewsRepository.save(review);
    await this.syncProductRating(productId);

    return new ReviewResponseDto(saved);
  }

  async remove(
    productId: string,
    reviewId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<void> {
    const review = await this.reviewsRepository.findById(reviewId);
    if (!review || review.productId !== productId) {
      throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    }

    const isOwner = review.userId === userId;
    const isAdmin = userRole === UserRole.ADMIN;
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('본인의 리뷰 또는 관리자만 삭제할 수 있습니다.');
    }

    await this.reviewsRepository.remove(review);
    await this.syncProductRating(productId);
  }

  async createReply(
    productId: string,
    reviewId: string,
    adminId: string,
    dto: CreateReviewReplyDto,
  ): Promise<ReviewResponseDto> {
    const review = await this.reviewsRepository.findById(reviewId);
    if (!review || review.productId !== productId) {
      throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    }

    const existing = await this.reviewsRepository.findReplyByReviewId(reviewId);
    if (existing) {
      throw new BadRequestException('이미 답글이 등록된 리뷰입니다. 수정 API를 사용해주세요.');
    }

    const reply = this.reviewsRepository.createReply({ reviewId, adminId, content: dto.content });
    await this.reviewsRepository.saveReply(reply);

    const full = await this.reviewsRepository.findById(reviewId);
    if (!full) throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    return new ReviewResponseDto(full);
  }

  async updateReply(
    productId: string,
    reviewId: string,
    dto: CreateReviewReplyDto,
  ): Promise<ReviewResponseDto> {
    const review = await this.reviewsRepository.findById(reviewId);
    if (!review || review.productId !== productId) {
      throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    }

    const reply = await this.reviewsRepository.findReplyByReviewId(reviewId);
    if (!reply) {
      throw new NotFoundException('답글을 찾을 수 없습니다.');
    }

    reply.content = dto.content;
    await this.reviewsRepository.saveReply(reply);

    const full = await this.reviewsRepository.findById(reviewId);
    if (!full) throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    return new ReviewResponseDto(full);
  }

  async removeReply(productId: string, reviewId: string): Promise<void> {
    const review = await this.reviewsRepository.findById(reviewId);
    if (!review || review.productId !== productId) {
      throw new NotFoundException('리뷰를 찾을 수 없습니다.');
    }

    const reply = await this.reviewsRepository.findReplyByReviewId(reviewId);
    if (!reply) {
      throw new NotFoundException('답글을 찾을 수 없습니다.');
    }

    await this.reviewsRepository.removeReply(reply);
  }

  private async syncProductRating(productId: string): Promise<void> {
    const { avg, count } = await this.reviewsRepository.calcAverageRating(productId);
    await this.productRepo.update(productId, {
      rating: Math.round(avg * 100) / 100,
      reviewCount: count,
    });
  }
}
