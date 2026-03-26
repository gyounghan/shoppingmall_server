import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateConsultingRequestDto {
  @ApiPropertyOptional({ description: '상담 제목', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @ApiPropertyOptional({ description: '상담 내용' })
  @IsOptional()
  @IsString()
  content?: string;
}
