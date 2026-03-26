import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InquiriesService } from './inquiries.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InquiryResponseDto } from './dto/inquiry-response.dto';

@ApiTags('상품 문의')
@ApiBearerAuth()
@Controller('inquiries')
@UseGuards(JwtAuthGuard)
export class MyInquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Get('me')
  @ApiOperation({ summary: '내 문의 목록 조회' })
  @ApiResponse({ status: 200, description: '내 문의 목록', type: [InquiryResponseDto] })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findMine(@Request() req): Promise<InquiryResponseDto[]> {
    return this.inquiriesService.findMine(req.user.id);
  }
}
