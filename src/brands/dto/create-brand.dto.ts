import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNotEmpty,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBrandDto {
  @ApiProperty({ description: '브랜드 슬러그 (소문자, 숫자, 하이픈만 가능)', example: 'shimano-korea' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'slug는 소문자, 숫자, 하이픈만 사용할 수 있습니다.',
  })
  slug: string;

  @ApiProperty({ description: '브랜드명', example: '시마노' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: '브랜드 설명', example: '일본의 대표적인 낚시용품 브랜드' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '로고 이미지 경로', example: '/images/brands/shimano.png' })
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiPropertyOptional({ description: '배경 색상', example: '#003366' })
  @IsString()
  @IsOptional()
  backgroundColor?: string;

  @ApiPropertyOptional({ description: '그라데이션 색상', example: '#0066cc' })
  @IsString()
  @IsOptional()
  gradientColor?: string;

  @ApiPropertyOptional({ description: '로고 보유 여부', example: true })
  @IsBoolean()
  @IsOptional()
  hasLogo?: boolean;

  @ApiPropertyOptional({ description: '오버레이 사용 여부', example: false })
  @IsBoolean()
  @IsOptional()
  hasOverlay?: boolean;
}
