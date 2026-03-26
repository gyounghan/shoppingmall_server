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
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { CreateReviewReplyDto } from './dto/create-review-reply.dto';
import { ReviewResponseDto } from './dto/review-response.dto';
import { QueryReviewDto } from './dto/query-review.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';

@ApiTags('리뷰')
@Controller('products/:productId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // ─── 공개 ─────────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: '상품 리뷰 목록 조회 (누구나)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiResponse({ status: 200, description: '리뷰 목록 반환' })
  @ApiResponse({ status: 404, description: '상품 없음' })
  async findByProduct(
    @Param('productId') productId: string,
    @Query() query: QueryReviewDto,
  ): Promise<PaginatedResponseDto<ReviewResponseDto>> {
    return this.reviewsService.findByProduct(productId, query);
  }

  // ─── 구매자 ──────────────────────────────────────────────────────────

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '리뷰 작성 (구매자만)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiResponse({ status: 201, description: '리뷰 작성 성공', type: ReviewResponseDto })
  @ApiResponse({ status: 400, description: '이미 리뷰를 작성함' })
  @ApiResponse({ status: 403, description: '구매 이력 없음' })
  @ApiResponse({ status: 404, description: '상품 없음' })
  async create(
    @Param('productId') productId: string,
    @Request() req,
    @Body() dto: CreateReviewDto,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.create(productId, req.user.id, dto);
  }

  @Patch(':reviewId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '리뷰 수정 (본인만)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'reviewId', description: '리뷰 ID' })
  @ApiResponse({ status: 200, description: '수정 성공', type: ReviewResponseDto })
  @ApiResponse({ status: 403, description: '본인 리뷰 아님' })
  @ApiResponse({ status: 404, description: '리뷰 없음' })
  async update(
    @Param('productId') productId: string,
    @Param('reviewId') reviewId: string,
    @Request() req,
    @Body() dto: UpdateReviewDto,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.update(productId, reviewId, req.user.id, dto);
  }

  @Delete(':reviewId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '리뷰 삭제 (본인 또는 관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'reviewId', description: '리뷰 ID' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  @ApiResponse({ status: 403, description: '권한 없음' })
  @ApiResponse({ status: 404, description: '리뷰 없음' })
  async remove(
    @Param('productId') productId: string,
    @Param('reviewId') reviewId: string,
    @Request() req,
  ): Promise<void> {
    return this.reviewsService.remove(productId, reviewId, req.user.id, req.user.role);
  }

  // ─── 관리자 답글 ───────────────────────────────────────────────────────

  @Post(':reviewId/reply')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '리뷰 답글 작성 (관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'reviewId', description: '리뷰 ID' })
  @ApiResponse({ status: 201, description: '답글 작성 성공', type: ReviewResponseDto })
  @ApiResponse({ status: 400, description: '이미 답글 존재' })
  @ApiResponse({ status: 403, description: '관리자만 가능' })
  async createReply(
    @Param('productId') productId: string,
    @Param('reviewId') reviewId: string,
    @Request() req,
    @Body() dto: CreateReviewReplyDto,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.createReply(productId, reviewId, req.user.id, dto);
  }

  @Patch(':reviewId/reply')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '리뷰 답글 수정 (관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'reviewId', description: '리뷰 ID' })
  @ApiResponse({ status: 200, description: '수정 성공', type: ReviewResponseDto })
  @ApiResponse({ status: 404, description: '리뷰 또는 답글 없음' })
  async updateReply(
    @Param('productId') productId: string,
    @Param('reviewId') reviewId: string,
    @Body() dto: CreateReviewReplyDto,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.updateReply(productId, reviewId, dto);
  }

  @Delete(':reviewId/reply')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '리뷰 답글 삭제 (관리자)' })
  @ApiParam({ name: 'productId', description: '상품 ID' })
  @ApiParam({ name: 'reviewId', description: '리뷰 ID' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  async removeReply(
    @Param('productId') productId: string,
    @Param('reviewId') reviewId: string,
  ): Promise<void> {
    return this.reviewsService.removeReply(productId, reviewId);
  }
}
