import { ApiProperty } from '@nestjs/swagger';

export class PaginatedResponseDto<T> {
  @ApiProperty({ description: '데이터 목록' })
  data: T[];

  @ApiProperty({ description: '전체 항목 수', example: 100 })
  total: number;

  @ApiProperty({ description: '현재 페이지', example: 1 })
  page: number;

  @ApiProperty({ description: '페이지당 항목 수', example: 20 })
  take: number;

  @ApiProperty({ description: '전체 페이지 수', example: 5 })
  totalPages: number;

  constructor(data: T[], total: number, page: number, take: number) {
    this.data = data;
    this.total = total;
    this.page = page;
    this.take = take;
    this.totalPages = take > 0 ? Math.ceil(total / take) : 0;
  }
}
