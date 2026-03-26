import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MaxLength, Min } from 'class-validator';

export class CreateLectureDto {
  @ApiProperty({ description: '강의 제목' })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: '유튜브 URL' })
  @IsString()
  @MaxLength(500)
  youtubeUrl: string;

  @ApiPropertyOptional({ description: '주제 (예: 트랜스듀서, 레이더 등)' })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  topic?: string;

  @ApiPropertyOptional({ description: '조회수 초기값 (기본 0)' })
  @IsInt()
  @Min(0)
  @IsOptional()
  views?: number;

  @ApiPropertyOptional({ description: '활성화 여부 (기본 true)' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
