import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lecture } from '../entities/lecture.entity';
import { QueryLectureDto } from '../dto/query-lecture.dto';

@Injectable()
export class LecturesRepository {
  constructor(
    @InjectRepository(Lecture)
    private readonly lectureRepo: Repository<Lecture>,
  ) {}

  create(data: Partial<Lecture>): Lecture {
    return this.lectureRepo.create(data as Lecture);
  }

  save(lecture: Lecture): Promise<Lecture> {
    return this.lectureRepo.save(lecture);
  }

  findAll(query: QueryLectureDto): Promise<[Lecture[], number]> {
    const { page = 1, take = 12, topic } = query;
    const where: any = { isActive: true };
    if (topic) where.topic = topic;

    return this.lectureRepo.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * take,
      take,
    });
  }

  findAllTopics(): Promise<string[]> {
    return this.lectureRepo
      .createQueryBuilder('l')
      .select('DISTINCT l.topic', 'topic')
      .where('l.isActive = :active', { active: true })
      .andWhere('l.topic IS NOT NULL')
      .getRawMany()
      .then((rows) => rows.map((r) => r.topic).filter(Boolean));
  }

  findById(id: string): Promise<Lecture | null> {
    return this.lectureRepo.findOne({ where: { id } });
  }

  incrementViews(id: string): Promise<void> {
    return this.lectureRepo.increment({ id }, 'views', 1).then(() => undefined);
  }

  async remove(lecture: Lecture): Promise<void> {
    await this.lectureRepo.remove(lecture);
  }
}
