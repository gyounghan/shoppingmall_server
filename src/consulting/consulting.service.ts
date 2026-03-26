import { Injectable } from '@nestjs/common';
import { CreateConsultingRequestDto } from './dto/create-consulting-request.dto';
import { ConsultingRequestResponseDto } from './dto/consulting-request-response.dto';
import { QueryConsultingDto } from './dto/query-consulting.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { ConsultingRepository } from './repositories/consulting.repository';

@Injectable()
export class ConsultingService {
  constructor(private readonly consultingRepository: ConsultingRepository) {}

  async create(
    userId: string,
    createDto: CreateConsultingRequestDto,
  ): Promise<ConsultingRequestResponseDto> {
    const request = this.consultingRepository.create({
      userId,
      title: createDto.title,
      content: createDto.content,
    });
    const saved = await this.consultingRepository.save(request);
    return new ConsultingRequestResponseDto(saved);
  }

  async findAll(query: QueryConsultingDto): Promise<PaginatedResponseDto<ConsultingRequestResponseDto>> {
    const [rows, total] = await this.consultingRepository.findAll(query);
    const page = query.page ?? 1;
    const take = query.take ?? 20;
    const data = rows.map((row) => new ConsultingRequestResponseDto(row));
    return new PaginatedResponseDto(data, total, page, take);
  }

  async findMine(userId: string): Promise<ConsultingRequestResponseDto[]> {
    const rows = await this.consultingRepository.findByUser(userId);
    return rows.map((row) => new ConsultingRequestResponseDto(row));
  }
}
