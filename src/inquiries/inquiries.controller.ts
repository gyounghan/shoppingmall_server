import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { InquiriesService } from './inquiries.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';
import { CreateInquiryAnswerDto } from './dto/create-inquiry-answer.dto';
import { InquiryResponseDto } from './dto/inquiry-response.dto';
import { QueryInquiryDto } from './dto/query-inquiry.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';

@ApiTags('상품 문의')
@Controller('products/:productId/inquiries')
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  // ─── 공개 ─────────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: '상품 문의 목록 조회 (누구나)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiResponse({ status: 200, description: '문의 목록 반환' })
  @ApiResponse({ status: 404, description: '상품 없음' })
  async findByProduct(
    @Param('productId') productId: string,
    @Query() query: QueryInquiryDto,
  ): Promise<PaginatedResponseDto<InquiryResponseDto>> {
    return this.inquiriesService.findByProduct(productId, query);
  }

  // ─── 회원 ────────────────────────────────────────────────────────────

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '상품 문의 작성 (회원)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiResponse({ status: 201, description: '문의 작성 성공', type: InquiryResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 404, description: '상품 없음' })
  async create(
    @Param('productId') productId: string,
    @Request() req,
    @Body() dto: CreateInquiryDto,
  ): Promise<InquiryResponseDto> {
    return this.inquiriesService.create(productId, req.user.id, dto);
  }

  @Patch(':inquiryId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '문의 수정 (본인, 답변 전만 가능)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'inquiryId', description: '문의 ID' })
  @ApiResponse({ status: 200, description: '수정 성공', type: InquiryResponseDto })
  @ApiResponse({ status: 400, description: '답변 완료된 문의는 수정 불가' })
  @ApiResponse({ status: 403, description: '본인 문의 아님' })
  @ApiResponse({ status: 404, description: '문의 없음' })
  async update(
    @Param('productId') productId: string,
    @Param('inquiryId') inquiryId: string,
    @Request() req,
    @Body() dto: UpdateInquiryDto,
  ): Promise<InquiryResponseDto> {
    return this.inquiriesService.update(productId, inquiryId, req.user.id, dto);
  }

  @Delete(':inquiryId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '문의 삭제 (본인 또는 관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'inquiryId', description: '문의 ID' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  @ApiResponse({ status: 403, description: '권한 없음' })
  @ApiResponse({ status: 404, description: '문의 없음' })
  async remove(
    @Param('productId') productId: string,
    @Param('inquiryId') inquiryId: string,
    @Request() req,
  ): Promise<void> {
    return this.inquiriesService.remove(productId, inquiryId, req.user.id, req.user.role);
  }

  // ─── 관리자 답변 ───────────────────────────────────────────────────────

  @Post(':inquiryId/answer')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '문의 답변 작성 (관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'inquiryId', description: '문의 ID' })
  @ApiResponse({ status: 201, description: '답변 작성 성공', type: InquiryResponseDto })
  @ApiResponse({ status: 400, description: '이미 답변 존재' })
  @ApiResponse({ status: 403, description: '관리자만 가능' })
  async createAnswer(
    @Param('productId') productId: string,
    @Param('inquiryId') inquiryId: string,
    @Request() req,
    @Body() dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    return this.inquiriesService.createAnswer(productId, inquiryId, req.user.id, dto);
  }

  @Patch(':inquiryId/answer')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '문의 답변 수정 (관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'inquiryId', description: '문의 ID' })
  @ApiResponse({ status: 200, description: '수정 성공', type: InquiryResponseDto })
  @ApiResponse({ status: 404, description: '문의 또는 답변 없음' })
  async updateAnswer(
    @Param('productId') productId: string,
    @Param('inquiryId') inquiryId: string,
    @Body() dto: CreateInquiryAnswerDto,
  ): Promise<InquiryResponseDto> {
    return this.inquiriesService.updateAnswer(productId, inquiryId, dto);
  }

  @Delete(':inquiryId/answer')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '문의 답변 삭제 (관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'inquiryId', description: '문의 ID' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  async removeAnswer(
    @Param('productId') productId: string,
    @Param('inquiryId') inquiryId: string,
  ): Promise<void> {
    return this.inquiriesService.removeAnswer(productId, inquiryId);
  }
}
