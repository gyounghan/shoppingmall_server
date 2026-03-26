import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lecture } from './entities/lecture.entity';
import { LecturesRepository } from './repositories/lectures.repository';
import { LecturesService } from './lectures.service';
import { LecturesController } from './lectures.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Lecture])],
  providers: [LecturesService, LecturesRepository],
  controllers: [LecturesController],
})
export class LecturesModule {}
