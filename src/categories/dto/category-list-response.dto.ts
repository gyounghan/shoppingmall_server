import { ApiProperty } from '@nestjs/swagger';
import { Category } from '../entities/category.entity';
import { CategoryResponseDto } from './category-response.dto';

export class CategoryListResponseDto {
  @ApiProperty({ description: '카테고리 목록', type: [CategoryResponseDto] })
  data: CategoryResponseDto[];

  @ApiProperty({ description: '전체 카테고리 수', example: 10 })
  total: number;

  @ApiProperty({ description: '현재 페이지', example: 1 })
  page: number;

  @ApiProperty({ description: '페이지당 항목 수', example: 20 })
  take: number;

  @ApiProperty({ description: '전체 페이지 수', example: 1 })
  totalPages: number;

  constructor(categories: Category[], total: number, page: number, take: number) {
    this.data = categories.map((category) => new CategoryResponseDto(category));
    this.total = total;
    this.page = page;
    this.take = take;
    this.totalPages = Math.ceil(total / take);
  }
}
