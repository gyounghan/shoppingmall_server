import { ApiProperty } from '@nestjs/swagger';
import { Category } from '../entities/category.entity';

export class CategoryResponseDto {
  @ApiProperty({ description: '카테고리 ID' })
  id: string;

  @ApiProperty({ description: '카테고리명', example: '릴' })
  name: string;

  @ApiProperty({ description: '카테고리 설명', nullable: true })
  description: string | null;

  @ApiProperty({ description: 'URL 슬러그 (프론트 UUID 하드코딩 제거용)', nullable: true, example: 'gps-plotter' })
  slug: string | null;

  @ApiProperty({ description: '부모 카테고리 ID (null이면 메인 카테고리)', nullable: true })
  parentId: string | null;

  @ApiProperty({ description: '활성화 여부' })
  isActive: boolean;

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(category: Category) {
    this.id = category.id;
    this.name = category.name;
    this.description = category.description;
    this.slug = category.slug ?? null;
    this.parentId = category.parentId ?? null;
    this.isActive = category.isActive;
    this.createdAt = category.createdAt;
    this.updatedAt = category.updatedAt;
  }
}
