import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { InquiriesService } from './inquiries.service';
import { InquiriesRepository } from './repositories/inquiries.repository';
import { Product } from '../products/entities/product.entity';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';
import { CreateInquiryAnswerDto } from './dto/create-inquiry-answer.dto';
import { UserRole } from '../auth/entities/user.entity';

describe('InquiriesService', () => {
  let service: InquiriesService;

  const mockProduct = { id: 'product-123', name: '낚시대', isActive: true };
  const mockUser = { id: 'user-123', name: '홍길동' };

  const mockInquiry = {
    id: 'inquiry-123',
    productId: 'product-123',
    userId: 'user-123',
    user: mockUser,
    title: '배송 관련 문의드립니다.',
    content: '이 상품의 배송은 얼마나 걸리나요?',
    answer: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockAnswer = {
    id: 'answer-123',
    inquiryId: 'inquiry-123',
    adminId: 'admin-123',
    content: '안녕하세요. 평균 2~3일 소요됩니다.',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockInquiriesRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findByProduct: jest.fn(),
    findById: jest.fn(),
    findByUser: jest.fn(),
    remove: jest.fn(),
    createAnswer: jest.fn(),
    saveAnswer: jest.fn(),
    findAnswerByInquiryId: jest.fn(),
    removeAnswer: jest.fn(),
  };

  const mockProductRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InquiriesService,
        { provide: InquiriesRepository, useValue: mockInquiriesRepository },
        { provide: getRepositoryToken(Product), useValue: mockProductRepo },
      ],
    }).compile();

    service = module.get<InquiriesService>(InquiriesService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─── create ──────────────────────────────────────────────────────────────

  describe('create', () => {
    const dto: CreateInquiryDto = {
      title: '배송 관련 문의드립니다.',
      content: '이 상품의 배송은 얼마나 걸리나요?',
    };

    it('회원이 문의를 작성하면 생성된 문의를 반환한다', async () => {
      mockProductRepo.findOne.mockResolvedValue(mockProduct);
      mockInquiriesRepository.create.mockReturnValue(mockInquiry);
      mockInquiriesRepository.save.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);

      const result = await service.create('product-123', 'user-123', dto);

      expect(result.title).toBe(dto.title);
      expect(result.isAnswered).toBe(false);
    });

    it('상품이 없으면 NotFoundException을 던진다', async () => {
      mockProductRepo.findOne.mockResolvedValue(null);

      await expect(service.create('none', 'user-123', dto)).rejects.toThrow(NotFoundException);
    });
  });

  // ─── findByProduct ────────────────────────────────────────────────────────

  describe('findByProduct', () => {
    it('상품의 문의 목록을 페이지네이션으로 반환한다', async () => {
      mockProductRepo.findOne.mockResolvedValue(mockProduct);
      mockInquiriesRepository.findByProduct.mockResolvedValue([[mockInquiry], 1]);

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
    it('본인의 문의를 수정한다', async () => {
      const updatedInquiry = { ...mockInquiry, title: '수정된 제목' };
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.save.mockResolvedValue(updatedInquiry);

      const dto: UpdateInquiryDto = { title: '수정된 제목' };
      const result = await service.update('product-123', 'inquiry-123', 'user-123', dto);

      expect(result.title).toBe('수정된 제목');
    });

    it('본인 문의가 아니면 ForbiddenException을 던진다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);

      await expect(
        service.update('product-123', 'inquiry-123', 'other-user', {}),
      ).rejects.toThrow(ForbiddenException);
    });

    it('답변이 이미 있으면 BadRequestException을 던진다', async () => {
      const answeredInquiry = { ...mockInquiry, answer: mockAnswer };
      mockInquiriesRepository.findById.mockResolvedValue(answeredInquiry);

      await expect(
        service.update('product-123', 'inquiry-123', 'user-123', { title: '수정' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── remove ───────────────────────────────────────────────────────────────

  describe('remove', () => {
    it('본인은 문의를 삭제할 수 있다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.remove.mockResolvedValue(mockInquiry);

      await expect(
        service.remove('product-123', 'inquiry-123', 'user-123', UserRole.CUSTOMER),
      ).resolves.toBeUndefined();
    });

    it('관리자는 타인의 문의도 삭제할 수 있다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.remove.mockResolvedValue(mockInquiry);

      await expect(
        service.remove('product-123', 'inquiry-123', 'admin-999', UserRole.ADMIN),
      ).resolves.toBeUndefined();
    });

    it('본인도 관리자도 아니면 ForbiddenException을 던진다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);

      await expect(
        service.remove('product-123', 'inquiry-123', 'other-user', UserRole.CUSTOMER),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ─── createAnswer ─────────────────────────────────────────────────────────

  describe('createAnswer', () => {
    const dto: CreateInquiryAnswerDto = { content: '안녕하세요. 평균 2~3일 소요됩니다.' };

    it('관리자가 답변을 작성한다', async () => {
      const inquiryWithAnswer = { ...mockInquiry, answer: mockAnswer };
      mockInquiriesRepository.findById
        .mockResolvedValueOnce(mockInquiry)
        .mockResolvedValueOnce(inquiryWithAnswer);
      mockInquiriesRepository.findAnswerByInquiryId.mockResolvedValue(null);
      mockInquiriesRepository.createAnswer.mockReturnValue(mockAnswer);
      mockInquiriesRepository.saveAnswer.mockResolvedValue(mockAnswer);

      const result = await service.createAnswer('product-123', 'inquiry-123', 'admin-123', dto);

      expect(result.isAnswered).toBe(true);
      expect(result.answer!.content).toBe(mockAnswer.content);
    });

    it('이미 답변이 있으면 BadRequestException을 던진다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.findAnswerByInquiryId.mockResolvedValue(mockAnswer);

      await expect(
        service.createAnswer('product-123', 'inquiry-123', 'admin-123', dto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── updateAnswer ─────────────────────────────────────────────────────────

  describe('updateAnswer', () => {
    it('답변을 수정한다', async () => {
      const updatedAnswer = { ...mockAnswer, content: '수정된 답변입니다.' };
      const inquiryWithUpdatedAnswer = { ...mockInquiry, answer: updatedAnswer };
      mockInquiriesRepository.findById
        .mockResolvedValueOnce(mockInquiry)
        .mockResolvedValueOnce(inquiryWithUpdatedAnswer);
      mockInquiriesRepository.findAnswerByInquiryId.mockResolvedValue(mockAnswer);
      mockInquiriesRepository.saveAnswer.mockResolvedValue(updatedAnswer);

      const dto: CreateInquiryAnswerDto = { content: '수정된 답변입니다.' };
      const result = await service.updateAnswer('product-123', 'inquiry-123', dto);

      expect(result.answer!.content).toBe('수정된 답변입니다.');
    });

    it('답변이 없으면 NotFoundException을 던진다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.findAnswerByInquiryId.mockResolvedValue(null);

      await expect(
        service.updateAnswer('product-123', 'inquiry-123', { content: '수정' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── removeAnswer ─────────────────────────────────────────────────────────

  describe('removeAnswer', () => {
    it('답변을 삭제한다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.findAnswerByInquiryId.mockResolvedValue(mockAnswer);
      mockInquiriesRepository.removeAnswer.mockResolvedValue(mockAnswer);

      await expect(
        service.removeAnswer('product-123', 'inquiry-123'),
      ).resolves.toBeUndefined();
    });

    it('답변이 없으면 NotFoundException을 던진다', async () => {
      mockInquiriesRepository.findById.mockResolvedValue(mockInquiry);
      mockInquiriesRepository.findAnswerByInquiryId.mockResolvedValue(null);

      await expect(
        service.removeAnswer('product-123', 'inquiry-123'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
