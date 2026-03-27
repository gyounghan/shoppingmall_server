import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { CreateUsabilityServiceRequestDto } from './dto/create-usability-service-request.dto';
import { UpdateUsabilityServiceRequestDto } from './dto/update-usability-service-request.dto';
import { UsabilityServiceRequestResponseDto } from './dto/usability-service-request-response.dto';
import { UsabilityServiceRepository } from './repositories/usability-service.repository';
import { UsabilityServiceRequestStatus } from './entities/usability-service-request.entity';

@Injectable()
export class UsabilityServiceService {
  constructor(
    private readonly usabilityServiceRepository: UsabilityServiceRepository,
  ) {}

  async create(
    userId: string,
    createDto: CreateUsabilityServiceRequestDto,
  ): Promise<UsabilityServiceRequestResponseDto> {
    const request = this.usabilityServiceRepository.create({
      userId,
      title: createDto.title,
      content: createDto.content,
    });
    const saved = await this.usabilityServiceRepository.save(request);
    return new UsabilityServiceRequestResponseDto(saved);
  }

  async findMine(userId: string): Promise<UsabilityServiceRequestResponseDto[]> {
    const rows = await this.usabilityServiceRepository.findByUser(userId);
    return rows.map((row) => new UsabilityServiceRequestResponseDto(row));
  }

  async update(
    id: string,
    userId: string,
    updateDto: UpdateUsabilityServiceRequestDto,
  ): Promise<UsabilityServiceRequestResponseDto> {
    const request = await this.usabilityServiceRepository.findOneByIdAndUser(id, userId);
    if (!request) throw new NotFoundException('서비스 요청을 찾을 수 없습니다.');
    if (request.status !== UsabilityServiceRequestStatus.PENDING) {
      throw new ForbiddenException('접수 대기 상태의 요청만 수정할 수 있습니다.');
    }
    if (updateDto.title !== undefined) request.title = updateDto.title;
    if (updateDto.content !== undefined) request.content = updateDto.content;
    const saved = await this.usabilityServiceRepository.save(request);
    return new UsabilityServiceRequestResponseDto(saved);
  }

  async findAll(): Promise<UsabilityServiceRequestResponseDto[]> {
    const rows = await this.usabilityServiceRepository.findAll();
    return rows.map((row) => new UsabilityServiceRequestResponseDto(row));
  }

  async updateStatus(
    id: string,
    status: UsabilityServiceRequestStatus,
  ): Promise<UsabilityServiceRequestResponseDto> {
    const request = await this.usabilityServiceRepository.findOneById(id);
    if (!request) throw new NotFoundException('서비스 요청을 찾을 수 없습니다.');
    request.status = status;
    const saved = await this.usabilityServiceRepository.save(request);
    return new UsabilityServiceRequestResponseDto(saved);
  }
}
