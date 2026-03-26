import { ApiProperty } from '@nestjs/swagger';
import {
  ConsultingRequest,
  ConsultingRequestStatus,
} from '../entities/consulting-request.entity';

export class ConsultingRequestResponseDto {
  @ApiProperty({ description: '상담 요청 ID' })
  id: string;

  @ApiProperty({ description: '사용자 ID' })
  userId: string;

  @ApiProperty({ description: '상담 제목' })
  title: string;

  @ApiProperty({ description: '상담 내용' })
  content: string;

  @ApiProperty({ description: '상담 상태', enum: ConsultingRequestStatus })
  status: ConsultingRequestStatus;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(request: ConsultingRequest) {
    this.id = request.id;
    this.userId = request.userId;
    this.title = request.title;
    this.content = request.content;
    this.status = request.status;
    this.createdAt = request.createdAt;
    this.updatedAt = request.updatedAt;
  }
}
