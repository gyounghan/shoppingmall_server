import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notice } from '../entities/notice.entity';
import { QueryNoticeDto } from '../dto/query-notice.dto';

@Injectable()
export class NoticesRepository {
  constructor(
    @InjectRepository(Notice)
    private readonly repo: Repository<Notice>,
  ) {}

  create(data: Partial<Notice>): Notice {
    return this.repo.create(data as Notice);
  }

  save(notice: Notice): Promise<Notice> {
    return this.repo.save(notice);
  }

  findAll(query: QueryNoticeDto): Promise<[Notice[], number]> {
    const { page = 1, take = 10 } = query;
    return this.repo.findAndCount({
      where: { isActive: true },
      order: { isImportant: 'DESC', createdAt: 'DESC' },
      skip: (page - 1) * take,
      take,
    });
  }

  findById(id: string): Promise<Notice | null> {
    return this.repo.findOne({ where: { id } });
  }

  async remove(notice: Notice): Promise<void> {
    await this.repo.remove(notice);
  }
}
