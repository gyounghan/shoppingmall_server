import { Injectable, NotFoundException } from '@nestjs/common';
import { LecturesRepository } from './repositories/lectures.repository';
import { CreateLectureDto } from './dto/create-lecture.dto';
import { UpdateLectureDto } from './dto/update-lecture.dto';
import { QueryLectureDto } from './dto/query-lecture.dto';
import { LectureResponseDto } from './dto/lecture-response.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';

@Injectable()
export class LecturesService {
  constructor(private readonly lecturesRepository: LecturesRepository) {}

  async findAll(query: QueryLectureDto): Promise<PaginatedResponseDto<LectureResponseDto>> {
    const [lectures, total] = await this.lecturesRepository.findAll(query);
    const page = query.page ?? 1;
    const take = query.take ?? 12;
    const data = lectures.map((l) => new LectureResponseDto(l));
    return new PaginatedResponseDto(data, total, page, take);
  }

  async findTopics(): Promise<string[]> {
    return this.lecturesRepository.findAllTopics();
  }

  async findOne(id: string): Promise<LectureResponseDto> {
    const lecture = await this.lecturesRepository.findById(id);
    if (!lecture) throw new NotFoundException(`강의를 찾을 수 없습니다. (ID: ${id})`);
    await this.lecturesRepository.incrementViews(id);
    lecture.views += 1; // 응답 DTO용 낙관적 반영
    return new LectureResponseDto(lecture);
  }

  async create(dto: CreateLectureDto): Promise<LectureResponseDto> {
    const lecture = this.lecturesRepository.create({
      title: dto.title,
      youtubeUrl: dto.youtubeUrl,
      topic: dto.topic ?? null,
      views: dto.views ?? 0,
      isActive: dto.isActive ?? true,
    });
    const saved = await this.lecturesRepository.save(lecture);
    return new LectureResponseDto(saved);
  }

  async update(id: string, dto: UpdateLectureDto): Promise<LectureResponseDto> {
    const lecture = await this.lecturesRepository.findById(id);
    if (!lecture) throw new NotFoundException(`강의를 찾을 수 없습니다. (ID: ${id})`);

    Object.assign(lecture, dto);
    const saved = await this.lecturesRepository.save(lecture);
    return new LectureResponseDto(saved);
  }

  async remove(id: string): Promise<void> {
    const lecture = await this.lecturesRepository.findById(id);
    if (!lecture) throw new NotFoundException(`강의를 찾을 수 없습니다. (ID: ${id})`);
    await this.lecturesRepository.remove(lecture);
  }
}
