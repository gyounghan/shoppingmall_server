import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ReviewsService } from './reviews.service';
import { ReviewsRepository } from './repositories/reviews.repository';
import { Product } from '../products/entities/product.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { CreateReviewReplyDto } from './dto/create-review-reply.dto';
import { UserRole } from '../auth/entities/user.entity';

describe('ReviewsService', () => {
  let service: ReviewsService;

  const mockProduct = {
    id: 'product-123',
    name: '낚시대',
    isActive: true,
    rating: 0,
    reviewCount: 0,
  };

  const mockUser = { id: 'user-123', name: '홍길동' };

  const mockReview = {
    id: 'review-123',
    productId: 'product-123',
    userId: 'user-123',
    user: mockUser,
    rating: 5,
    content: '정말 좋은 상품입니다. 만족합니다.',
    reply: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockReply = {
    id: 'reply-123',
    reviewId: 'review-123',
    adminId: 'admin-123',
    content: '소중한 리뷰 감사합니다.',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockReviewsRepository = {
    hasPurchased: jest.fn(),
    findByUserAndProduct: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    findByProduct: jest.fn(),
    findById: jest.fn(),
    findByUser: jest.fn(),
    remove: jest.fn(),
    calcAverageRating: jest.fn().mockResolvedValue({ avg: 5, count: 1 }),
    createReply: jest.fn(),
    saveReply: jest.fn(),
    findReplyByReviewId: jest.fn(),
    removeReply: jest.fn(),
  };

  const mockProductRepo = {
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: ReviewsRepository, useValue: mockReviewsRepository },
        { provide: getRepositoryToken(Product), useValue: mockProductRepo },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
    jest.clearAllMocks();
    mockReviewsRepository.calcAverageRating.mockResolvedValue({ avg: 5, count: 1 });
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── create ──────────────────────────────────────────────────────────────

  describe('create', () => {
    const dto: CreateReviewDto = { rating: 5, content: '정말 좋은 상품입니다. 만족합니다.' };

    it('구매자가 리뷰를 작성하면 생성된 리뷰를 반환한다', async () => {
      mockProductRepo.findOne.mockResolvedValue(mockProduct);
      mockReviewsRepository.hasPurchased.mockResolvedValue(true);
      mockReviewsRepository.findByUserAndProduct.mockResolvedValue(null);
      mockReviewsRepository.create.mockReturnValue(mockReview);
      mockReviewsRepository.save.mockResolvedValue(mockReview);
      mockReviewsRepository.findById.mockResolvedValue(mockReview);

      const result = await service.create('product-123', 'user-123', dto);

      expect(result.rating).toBe(5);
      expect(result.content).toBe(dto.content);
      expect(mockProductRepo.update).toHaveBeenCalled();
    });

    it('상품이 없으면 NotFoundException을 던진다', async () => {
      mockProductRepo.findOne.mockResolvedValue(null);

      await expect(service.create('none', 'user-123', dto)).rejects.toThrow(NotFoundException);
    });

    it('구매 이력이 없으면 ForbiddenException을 던진다', async () => {
      mockProductRepo.findOne.mockResolvedValue(mockProduct);
      mockReviewsRepository.hasPurchased.mockResolvedValue(false);

      await expect(service.create('product-123', 'user-123', dto)).rejects.toThrow(ForbiddenException);
    });

    it('이미 리뷰를 작성했으면 BadRequestException을 던진다', async () => {
      mockProductRepo.findOne.mockResolvedValue(mockProduct);
      mockReviewsRepository.hasPurchased.mockResolvedValue(true);
      mockReviewsRepository.findByUserAndProduct.mockResolvedValue(mockReview);

      await expect(service.create('product-123', 'user-123', dto)).rejects.toThrow(BadRequestException);
    });
  });

  // ─── findByProduct ────────────────────────────────────────────────────────

  describe('findByProduct', () => {
    it('상품의 리뷰 목록을 페이지네이션으로 반환한다', async () => {
      mockProductRepo.findOne.mockResolvedValue(mockProduct);
      mockReviewsRepository.findByProduct.mockResolvedValue([[mockReview], 1]);

      const result = await service.findByProduct('product-123', { page: 1, take: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('상품이 없으면 NotFoundException을 던진다', async () => {
      mockProductRepo.findOne.mockResolvedValue(null);

      await expect(service.findByProduct('none', { page: 1, take: 10 })).rejects.toThrow(NotFoundException);
    });
  });

  // ─── update ───────────────────────────────────────────────────────────────

  describe('update', () => {
    it('본인의 리뷰를 수정한다', async () => {
      const updatedReview = { ...mockReview, rating: 4 };
      mockReviewsRepository.findById.mockResolvedValue(mockReview);
      mockReviewsRepository.save.mockResolvedValue(updatedReview);

      const dto: UpdateReviewDto = { rating: 4 };
      const result = await service.update('product-123', 'review-123', 'user-123', dto);

      expect(result.rating).toBe(4);
    });

    it('본인 리뷰가 아니면 ForbiddenException을 던진다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(mockReview);

      const dto: UpdateReviewDto = { rating: 3 };
      await expect(
        service.update('product-123', 'review-123', 'other-user', dto),
      ).rejects.toThrow(ForbiddenException);
    });

    it('리뷰가 없으면 NotFoundException을 던진다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(null);

      await expect(
        service.update('product-123', 'review-123', 'user-123', {}),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── remove ───────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('본인은 리뷰를 삭제할 수 있다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(mockReview);
      mockReviewsRepository.remove.mockResolvedValue(mockReview);

      await expect(
        service.remove('product-123', 'review-123', 'user-123', UserRole.CUSTOMER),
      ).resolves.toBeUndefined();
    });

    it('관리자는 타인의 리뷰도 삭제할 수 있다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(mockReview);
      mockReviewsRepository.remove.mockResolvedValue(mockReview);

      await expect(
        service.remove('product-123', 'review-123', 'admin-999', UserRole.ADMIN),
      ).resolves.toBeUndefined();
    });

    it('본인이 아니고 관리자도 아니면 ForbiddenException을 던진다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(mockReview);

      await expect(
        service.remove('product-123', 'review-123', 'other-user', UserRole.CUSTOMER),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── createReply ──────────────────────────────────────────────────────────

  describe('createReply', () => {
    const replyDto: CreateReviewReplyDto = { content: '소중한 리뷰 감사합니다.' };

    it('관리자가 답글을 작성한다', async () => {
      const reviewWithReply = { ...mockReview, reply: mockReply };
      mockReviewsRepository.findById
        .mockResolvedValueOnce(mockReview)
        .mockResolvedValueOnce(reviewWithReply);
      mockReviewsRepository.findReplyByReviewId.mockResolvedValue(null);
      mockReviewsRepository.createReply.mockReturnValue(mockReply);
      mockReviewsRepository.saveReply.mockResolvedValue(mockReply);

      const result = await service.createReply('product-123', 'review-123', 'admin-123', replyDto);

      expect(result.reply).not.toBeNull();
      expect(result.reply!.content).toBe(mockReply.content);
    });

    it('이미 답글이 있으면 BadRequestException을 던진다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(mockReview);
      mockReviewsRepository.findReplyByReviewId.mockResolvedValue(mockReply);

      await expect(
        service.createReply('product-123', 'review-123', 'admin-123', replyDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── updateReply / removeReply ────────────────────────────────────────────

  describe('updateReply', () => {
    it('답글을 수정한다', async () => {
      const updatedReply = { ...mockReply, content: '수정된 답글입니다.' };
      const reviewWithUpdatedReply = { ...mockReview, reply: updatedReply };
      mockReviewsRepository.findById
        .mockResolvedValueOnce(mockReview)
        .mockResolvedValueOnce(reviewWithUpdatedReply);
      mockReviewsRepository.findReplyByReviewId.mockResolvedValue(mockReply);
      mockReviewsRepository.saveReply.mockResolvedValue(updatedReply);

      const dto: CreateReviewReplyDto = { content: '수정된 답글입니다.' };
      const result = await service.updateReply('product-123', 'review-123', dto);

      expect(result.reply!.content).toBe('수정된 답글입니다.');
    });
  });

  describe('removeReply', () => {
    it('답글을 삭제한다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(mockReview);
      mockReviewsRepository.findReplyByReviewId.mockResolvedValue(mockReply);
      mockReviewsRepository.removeReply.mockResolvedValue(mockReply);

      await expect(
        service.removeReply('product-123', 'review-123'),
      ).resolves.toBeUndefined();
    });

    it('답글이 없으면 NotFoundException을 던진다', async () => {
      mockReviewsRepository.findById.mockResolvedValue(mockReview);
      mockReviewsRepository.findReplyByReviewId.mockResolvedValue(null);

      await expect(
        service.removeReply('product-123', 'review-123'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
