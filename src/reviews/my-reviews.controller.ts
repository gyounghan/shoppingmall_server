import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReviewResponseDto } from './dto/review-response.dto';

@ApiTags('리뷰')
@ApiBearerAuth()
@Controller('reviews')
@UseGuards(JwtAuthGuard)
export class MyReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('me')
  @ApiOperation({ summary: '내 리뷰 목록 조회' })
  @ApiResponse({ status: 200, description: '내 리뷰 목록', type: [ReviewResponseDto] })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findMine(@Request() req): Promise<ReviewResponseDto[]> {
    return this.reviewsService.findMine(req.user.id);
  }
}
