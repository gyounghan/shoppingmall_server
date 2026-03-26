import { ApiProperty } from '@nestjs/swagger';
import { Notice } from '../entities/notice.entity';

export class NoticeResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty() content: string;
  @ApiProperty() isImportant: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  constructor(notice: Notice) {
    this.id = notice.id;
    this.title = notice.title;
    this.content = notice.content;
    this.isImportant = notice.isImportant;
    this.createdAt = notice.createdAt;
    this.updatedAt = notice.updatedAt;
  }
}
