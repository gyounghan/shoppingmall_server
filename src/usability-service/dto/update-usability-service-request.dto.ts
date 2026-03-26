import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUsabilityServiceRequestDto {
  @ApiPropertyOptional({ description: '서비스 요청 제목', maxLength: 150 })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @ApiPropertyOptional({ description: '서비스 요청 내용' })
  @IsOptional()
  @IsString()
  content?: string;
}
