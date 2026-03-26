import { ApiProperty } from '@nestjs/swagger';
import {
  UsabilityServiceRequest,
  UsabilityServiceRequestStatus,
} from '../entities/usability-service-request.entity';

export class UsabilityServiceRequestResponseDto {
  @ApiProperty({ description: '서비스 요청 ID' })
  id: string;

  @ApiProperty({ description: '사용자 ID' })
  userId: string;

  @ApiProperty({ description: '요청 제목' })
  title: string;

  @ApiProperty({ description: '요청 내용' })
  content: string;

  @ApiProperty({ description: '요청 상태', enum: UsabilityServiceRequestStatus })
  status: UsabilityServiceRequestStatus;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(request: UsabilityServiceRequest) {
    this.id = request.id;
    this.userId = request.userId;
    this.title = request.title;
    this.content = request.content;
    this.status = request.status;
    this.createdAt = request.createdAt;
    this.updatedAt = request.updatedAt;
  }
}
