import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryLectureDto {
  @ApiPropertyOptional({ description: '주제 필터' })
  @IsString()
  @IsOptional()
  topic?: string;

  @ApiPropertyOptional({ description: '페이지 번호 (기본 1)', default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ description: '페이지 크기 (기본 12, 최대 50)', default: 12 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  @IsOptional()
  take?: number = 12;
}
