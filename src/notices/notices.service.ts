import { Injectable, NotFoundException } from '@nestjs/common';
import { NoticesRepository } from './repositories/notices.repository';
import { CreateNoticeDto } from './dto/create-notice.dto';
import { UpdateNoticeDto } from './dto/update-notice.dto';
import { QueryNoticeDto } from './dto/query-notice.dto';
import { NoticeResponseDto } from './dto/notice-response.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';

@Injectable()
export class NoticesService {
  constructor(private readonly noticesRepository: NoticesRepository) {}

  async findAll(query: QueryNoticeDto): Promise<PaginatedResponseDto<NoticeResponseDto>> {
    const [notices, total] = await this.noticesRepository.findAll(query);
    return new PaginatedResponseDto(
      notices.map((n) => new NoticeResponseDto(n)),
      total,
      query.page ?? 1,
      query.take ?? 10,
    );
  }

  async findOne(id: string): Promise<NoticeResponseDto> {
    const notice = await this.noticesRepository.findById(id);
    if (!notice || !notice.isActive) throw new NotFoundException('공지사항을 찾을 수 없습니다.');
    return new NoticeResponseDto(notice);
  }

  async create(dto: CreateNoticeDto): Promise<NoticeResponseDto> {
    const notice = this.noticesRepository.create({
      title: dto.title,
      content: dto.content,
      isImportant: dto.isImportant ?? false,
      isActive: dto.isActive ?? true,
    });
    return new NoticeResponseDto(await this.noticesRepository.save(notice));
  }

  async update(id: string, dto: UpdateNoticeDto): Promise<NoticeResponseDto> {
    const notice = await this.noticesRepository.findById(id);
    if (!notice) throw new NotFoundException('공지사항을 찾을 수 없습니다.');
    Object.assign(notice, dto);
    return new NoticeResponseDto(await this.noticesRepository.save(notice));
  }

  async remove(id: string): Promise<void> {
    const notice = await this.noticesRepository.findById(id);
    if (!notice) throw new NotFoundException('공지사항을 찾을 수 없습니다.');
    await this.noticesRepository.remove(notice);
  }
}
