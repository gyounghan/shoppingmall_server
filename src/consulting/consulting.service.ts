import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { CreateConsultingRequestDto } from './dto/create-consulting-request.dto';
import { UpdateConsultingRequestDto } from './dto/update-consulting-request.dto';
import { ConsultingRequestResponseDto } from './dto/consulting-request-response.dto';
import { QueryConsultingDto } from './dto/query-consulting.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { ConsultingRepository } from './repositories/consulting.repository';
import { ConsultingRequestStatus } from './entities/consulting-request.entity';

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

  async update(
    id: string,
    userId: string,
    updateDto: UpdateConsultingRequestDto,
  ): Promise<ConsultingRequestResponseDto> {
    const request = await this.consultingRepository.findOneByIdAndUser(id, userId);
    if (!request) throw new NotFoundException('상담 요청을 찾을 수 없습니다.');
    if (request.status !== ConsultingRequestStatus.PENDING) {
      throw new ForbiddenException('접수 대기 상태의 요청만 수정할 수 있습니다.');
    }
    if (updateDto.title !== undefined) request.title = updateDto.title;
    if (updateDto.content !== undefined) request.content = updateDto.content;
    const saved = await this.consultingRepository.save(request);
    return new ConsultingRequestResponseDto(saved);
  }

  async updateStatus(id: string, status: string): Promise<ConsultingRequestResponseDto> {
    const request = await this.consultingRepository.findById(id);
    if (!request) throw new NotFoundException('상담 요청을 찾을 수 없습니다.');
    request.status = status as ConsultingRequestStatus;
    const saved = await this.consultingRepository.save(request);
    return new ConsultingRequestResponseDto(saved);
  }
}
