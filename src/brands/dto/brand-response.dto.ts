import { ApiProperty } from '@nestjs/swagger';
import { Brand } from '../entities/brand.entity';

export class BrandResponseDto {
  @ApiProperty({ description: '브랜드 ID' })
  id: string;

  @ApiProperty({ description: '슬러그', example: 'shimano-korea' })
  slug: string;

  @ApiProperty({ description: '브랜드명', example: '시마노' })
  name: string;

  @ApiProperty({ description: '브랜드 설명', nullable: true })
  description: string | null;

  @ApiProperty({ description: '로고 경로', nullable: true })
  logo: string | null;

  @ApiProperty({ description: '완전한 로고 URL' })
  logoUrl: string; // 완전한 이미지 URL

  @ApiProperty({ description: '배경 색상', nullable: true })
  backgroundColor: string | null;

  @ApiProperty({ description: '그라데이션 색상', nullable: true })
  gradientColor: string | null;

  @ApiProperty({ description: '로고 보유 여부' })
  hasLogo: boolean;

  @ApiProperty({ description: '오버레이 사용 여부' })
  hasOverlay: boolean;

  @ApiProperty({ description: '상품 수', example: 15 })
  productCount: number;

  @ApiProperty({ description: '활성화 여부' })
  isActive: boolean;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(brand: Brand, baseUrl?: string) {
    this.id = brand.id;
    this.slug = brand.slug;
    this.name = brand.name;
    this.description = brand.description;
    this.logo = brand.logo;
    // logo가 URL 형식이면 그대로 사용, 아니면 baseUrl과 결합
    this.logoUrl = brand.logo?.startsWith('http')
      ? brand.logo
      : brand.logo?.startsWith('/')
        ? `${baseUrl || 'http://localhost:3000'}${brand.logo}`
        : brand.logo || '';
    this.backgroundColor = brand.backgroundColor;
    this.gradientColor = brand.gradientColor;
    this.hasLogo = brand.hasLogo;
    this.hasOverlay = brand.hasOverlay;
    this.productCount = brand.productCount;
    this.isActive = brand.isActive;
    this.createdAt = brand.createdAt;
    this.updatedAt = brand.updatedAt;
  }
}
