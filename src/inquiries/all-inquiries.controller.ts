import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InquiriesService } from './inquiries.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { InquiryResponseDto } from './dto/inquiry-response.dto';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { CreateInquiryAnswerDto } from './dto/create-inquiry-answer.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

@ApiTags('상품 문의 (전체)')
@Controller('inquiries')
export class AllInquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '일반 문의 작성 (회원, 상품 미지정)' })
  @ApiResponse({ status: 201, description: '문의 작성 성공', type: InquiryResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async create(
    @Request() req,
    @Body() dto: CreateInquiryDto,
  ): Promise<InquiryResponseDto> {
    return this.inquiriesService.createGeneral(req.user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '일반 문의 삭제 (본인 또는 관리자)' })
  @ApiParam({ name: 'id', description: '문의 ID' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  @ApiResponse({ status: 403, description: '권한 없음' })
  @ApiResponse({ status: 404, description: '문의 없음' })
  async remove(
    @Param('id') id: string,
    @Request() req,
  ): Promise<void> {
    return this.inquiriesService.removeGeneral(id, req.user.id, req.user.role);
  }

  @Post(':id/answer')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '문의 답변 작성 (관리자, 문의 ID만으로)' })
  @ApiParam({ name: 'id', description: '문의 ID' })
  @ApiResponse({ status: 201, description: '답변 작성 성공', type: InquiryResponseDto })
  @ApiResponse({ status: 400, description: '이미 답변 존재' })
  @ApiResponse({ status: 403, description: '관리자만 가능' })
  @ApiResponse({ status: 404, description: '문의 없음' })
  async createAnswer(
    @Param('id') id: string,
    @Request() req,
    @Body() dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    return this.inquiriesService.createAnswerById(id, req.user.id, dto);
  }

  @Patch(':id/answer')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '문의 답변 수정 (관리자, 문의 ID만으로)' })
  @ApiParam({ name: 'id', description: '문의 ID' })
  @ApiResponse({ status: 200, description: '수정 성공', type: InquiryResponseDto })
  @ApiResponse({ status: 404, description: '문의 또는 답변 없음' })
  async updateAnswer(
    @Param('id') id: string,
    @Body() dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    return this.inquiriesService.updateAnswerById(id, dto);
  }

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
