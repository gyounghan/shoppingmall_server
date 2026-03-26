import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Lecture } from '../entities/lecture.entity';

export class LectureResponseDto {
  @ApiProperty({ description: '강의 ID' })
  id: string;

  @ApiProperty({ description: '강의 제목' })
  title: string;

  @ApiProperty({ description: '유튜브 URL' })
  youtubeUrl: string;

  @ApiPropertyOptional({ description: '주제', nullable: true })
  topic: string | null;

  @ApiProperty({ description: '조회수' })
  views: number;

  @ApiProperty({ description: '활성화 여부' })
  isActive: boolean;

  @ApiProperty({ description: '등록일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(lecture: Lecture) {
    this.id = lecture.id;
    this.title = lecture.title;
    this.youtubeUrl = lecture.youtubeUrl;
    this.topic = lecture.topic;
    this.views = lecture.views;
    this.isActive = lecture.isActive;
    this.createdAt = lecture.createdAt;
    this.updatedAt = lecture.updatedAt;
  }
}
