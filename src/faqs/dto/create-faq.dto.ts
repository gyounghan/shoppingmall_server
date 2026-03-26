import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateFaqDto {
  @ApiProperty({ description: '질문' })
  @IsString()
  @MaxLength(300)
  question: string;

  @ApiProperty({ description: '답변' })
  @IsString()
  answer: string;

  @ApiPropertyOptional({ description: '카테고리' })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: '정렬 순서 (기본 0)', default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  order?: number;

  @ApiPropertyOptional({ description: '활성화 여부 (기본 true)' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
