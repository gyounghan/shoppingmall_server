import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConsultingRequest } from '../entities/consulting-request.entity';
import { QueryConsultingDto } from '../dto/query-consulting.dto';

@Injectable()
export class ConsultingRepository {
  constructor(
    @InjectRepository(ConsultingRequest)
    private readonly consultingRequestRepo: Repository<ConsultingRequest>,
  ) {}

  create(data: Partial<ConsultingRequest>): ConsultingRequest {
    return this.consultingRequestRepo.create(data as ConsultingRequest);
  }

  save(request: ConsultingRequest): Promise<ConsultingRequest> {
    return this.consultingRequestRepo.save(request);
  }

  findByUser(userId: string): Promise<ConsultingRequest[]> {
    return this.consultingRequestRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  findOneByIdAndUser(id: string, userId: string): Promise<ConsultingRequest | null> {
    return this.consultingRequestRepo.findOne({ where: { id, userId } });
  }

  findById(id: string): Promise<ConsultingRequest | null> {
    return this.consultingRequestRepo.findOne({ where: { id } });
  }

  findAll(query: QueryConsultingDto): Promise<[ConsultingRequest[], number]> {
    const { page = 1, take = 20, status } = query;
    const where: Partial<ConsultingRequest> = {};
    if (status) where.status = status;

    return this.consultingRequestRepo.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * take,
      take,
    });
  }
}
