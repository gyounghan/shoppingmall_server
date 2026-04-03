import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InquiriesRepository } from './repositories/inquiries.repository';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';
import { CreateInquiryAnswerDto } from './dto/create-inquiry-answer.dto';
import { InquiryResponseDto } from './dto/inquiry-response.dto';
import { QueryInquiryDto } from './dto/query-inquiry.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { Product } from '../products/entities/product.entity';
import { UserRole } from '../auth/entities/user.entity';

@Injectable()
export class InquiriesService {
  constructor(
    private readonly inquiriesRepository: InquiriesRepository,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async create(
    productId: string,
    userId: string,
    dto: CreateInquiryDto,
  ): Promise<InquiryResponseDto> {
    const product = await this.productRepo.findOne({ where: { id: productId, isActive: true } });
    if (!product) {
      throw new NotFoundException('상품을 찾을 수 없습니다.');
    }

    const inquiry = this.inquiriesRepository.create({
      productId,
      userId,
      title: dto.title,
      content: dto.content,
    });
    const saved = await this.inquiriesRepository.save(inquiry);
    const full = await this.inquiriesRepository.findById(saved.id);
    if (!full) throw new NotFoundException('문의를 찾을 수 없습니다.');
    return new InquiryResponseDto(full);
  }

  async findByProduct(
    productId: string,
    query: QueryInquiryDto,
  ): Promise<PaginatedResponseDto<InquiryResponseDto>> {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('상품을 찾을 수 없습니다.');
    }

    const [inquiries, total] = await this.inquiriesRepository.findByProduct(productId, query);
    const data = inquiries.map((i) => new InquiryResponseDto(i));
    return new PaginatedResponseDto(data, total, query.page ?? 1, query.take ?? 10);
  }

  async findMine(userId: string): Promise<InquiryResponseDto[]> {
    const inquiries = await this.inquiriesRepository.findByUser(userId);
    return inquiries.map((i) => new InquiryResponseDto(i));
  }

  async findAll(
    keyword: string | undefined,
    page: number,
    take: number,
  ): Promise<PaginatedResponseDto<InquiryResponseDto>> {
    const [inquiries, total] = await this.inquiriesRepository.findAll(keyword, page, take);
    const data = inquiries.map((i) => new InquiryResponseDto(i));
    return new PaginatedResponseDto(data, total, page, take);
  }

  async createGeneral(userId: string, dto: CreateInquiryDto): Promise<InquiryResponseDto> {
    const inquiry = this.inquiriesRepository.create({
      productId: null,
      userId,
      title: dto.title,
      content: dto.content,
    });
    const saved = await this.inquiriesRepository.save(inquiry);
    const full = await this.inquiriesRepository.findById(saved.id);
    if (!full) throw new NotFoundException('문의를 찾을 수 없습니다.');
    return new InquiryResponseDto(full);
  }

  async removeGeneral(inquiryId: string, userId: string, userRole: UserRole): Promise<void> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry || inquiry.productId !== null) {
      throw new NotFoundException('일반 문의를 찾을 수 없습니다.');
    }
    const isOwner = inquiry.userId === userId;
    const isAdmin = userRole === UserRole.ADMIN;
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('본인의 문의 또는 관리자만 삭제할 수 있습니다.');
    }
    await this.inquiriesRepository.remove(inquiry);
  }

  async update(
    productId: string,
    inquiryId: string,
    userId: string,
    dto: UpdateInquiryDto,
  ): Promise<InquiryResponseDto> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry || inquiry.productId !== productId) {
      throw new NotFoundException('문의를 찾을 수 없습니다.');
    }
    if (inquiry.userId !== userId) {
      throw new ForbiddenException('본인의 문의만 수정할 수 있습니다.');
    }
    if (inquiry.answer) {
      throw new BadRequestException('답변이 등록된 문의는 수정할 수 없습니다.');
    }

    if (dto.title !== undefined) inquiry.title = dto.title;
    if (dto.content !== undefined) inquiry.content = dto.content;

    const saved = await this.inquiriesRepository.save(inquiry);
    return new InquiryResponseDto(saved);
  }

  async remove(
    productId: string,
    inquiryId: string,
    userId: string,
    userRole: UserRole,
  ): Promise<void> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry || inquiry.productId !== productId) {
      throw new NotFoundException('문의를 찾을 수 없습니다.');
    }

    const isOwner = inquiry.userId === userId;
    const isAdmin = userRole === UserRole.ADMIN;
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('본인의 문의 또는 관리자만 삭제할 수 있습니다.');
    }

    await this.inquiriesRepository.remove(inquiry);
  }

  // ─── 관리자 답변 ─────────────────────────────────────────────────────────

  async createAnswer(
    productId: string,
    inquiryId: string,
    adminId: string,
    dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry || inquiry.productId !== productId) {
      throw new NotFoundException('문의를 찾을 수 없습니다.');
    }

    const existing = await this.inquiriesRepository.findAnswerByInquiryId(inquiryId);
    if (existing) {
      throw new BadRequestException('이미 답변이 등록된 문의입니다. 수정 API를 사용해주세요.');
    }

    const answer = this.inquiriesRepository.createAnswer({ inquiryId, adminId, content: dto.content });
    await this.inquiriesRepository.saveAnswer(answer);

    const full = await this.inquiriesRepository.findById(inquiryId);
    if (!full) throw new NotFoundException('문의를 찾을 수 없습니다.');
    return new InquiryResponseDto(full);
  }

  async updateAnswer(
    productId: string,
    inquiryId: string,
    dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry || inquiry.productId !== productId) {
      throw new NotFoundException('문의를 찾을 수 없습니다.');
    }

    const answer = await this.inquiriesRepository.findAnswerByInquiryId(inquiryId);
    if (!answer) {
      throw new NotFoundException('답변을 찾을 수 없습니다.');
    }

    answer.content = dto.content;
    await this.inquiriesRepository.saveAnswer(answer);

    const full = await this.inquiriesRepository.findById(inquiryId);
    if (!full) throw new NotFoundException('문의를 찾을 수 없습니다.');
    return new InquiryResponseDto(full);
  }

  async removeAnswer(productId: string, inquiryId: string): Promise<void> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry || inquiry.productId !== productId) {
      throw new NotFoundException('문의를 찾을 수 없습니다.');
    }

    const answer = await this.inquiriesRepository.findAnswerByInquiryId(inquiryId);
    if (!answer) {
      throw new NotFoundException('답변을 찾을 수 없습니다.');
    }

    await this.inquiriesRepository.removeAnswer(answer);
  }

  // ─── 관리자 답변 (문의 ID만으로) ─────────────────────────────────────────

  async createAnswerById(
    inquiryId: string,
    adminId: string,
    dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry) throw new NotFoundException('문의를 찾을 수 없습니다.');

    const existing = await this.inquiriesRepository.findAnswerByInquiryId(inquiryId);
    if (existing) {
      throw new BadRequestException('이미 답변이 등록된 문의입니다. 수정 API를 사용해주세요.');
    }

    const answer = this.inquiriesRepository.createAnswer({ inquiryId, adminId, content: dto.content });
    await this.inquiriesRepository.saveAnswer(answer);

    const full = await this.inquiriesRepository.findById(inquiryId);
    if (!full) throw new NotFoundException('문의를 찾을 수 없습니다.');
    return new InquiryResponseDto(full);
  }

  async updateAnswerById(
    inquiryId: string,
    dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    const inquiry = await this.inquiriesRepository.findById(inquiryId);
    if (!inquiry) throw new NotFoundException('문의를 찾을 수 없습니다.');

    const answer = await this.inquiriesRepository.findAnswerByInquiryId(inquiryId);
    if (!answer) throw new NotFoundException('답변을 찾을 수 없습니다.');

    answer.content = dto.content;
    await this.inquiriesRepository.saveAnswer(answer);

    const full = await this.inquiriesRepository.findById(inquiryId);
    if (!full) throw new NotFoundException('문의를 찾을 수 없습니다.');
    return new InquiryResponseDto(full);
  }
}
