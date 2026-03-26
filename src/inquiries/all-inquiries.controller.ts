import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InquiriesService } from './inquiries.service';
import { InquiryResponseDto } from './dto/inquiry-response.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

@ApiTags('상품 문의 (전체)')
@Controller('inquiries')
export class AllInquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Get()
  @ApiOperation({ summary: '전체 상품 문의 목록 (누구나, 키워드 검색 가능)' })
  @ApiQuery({ name: 'keyword', required: false, description: '제목/내용 검색어' })
  @ApiQuery({ name: 'page', required: false, description: '페이지 (기본 1)' })
  @ApiQuery({ name: 'take', required: false, description: '페이지 크기 (기본 10)' })
  @ApiResponse({ status: 200, description: '문의 목록 반환' })
  async findAll(
    @Query('keyword') keyword?: string,
    @Query('page') page = '1',
    @Query('take') take = '10',
  ): Promise<PaginatedResponseDto<InquiryResponseDto>> {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const takeNum = Math.min(50, Math.max(1, parseInt(take, 10) || 10));
    return this.inquiriesService.findAll(keyword?.trim() || undefined, pageNum, takeNum);
  }
}
