import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ConsultingService } from './consulting.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateConsultingRequestDto } from './dto/create-consulting-request.dto';
import { ConsultingRequestResponseDto } from './dto/consulting-request-response.dto';

@ApiTags('상담')
@ApiBearerAuth()
@Controller('consulting')
@UseGuards(JwtAuthGuard)
export class ConsultingController {
  constructor(private readonly consultingService: ConsultingService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '상담 요청 생성' })
  @ApiResponse({ status: 201, description: '상담 요청 생성 성공', type: ConsultingRequestResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async create(
    @Request() req,
    @Body() createDto: CreateConsultingRequestDto,
  ): Promise<ConsultingRequestResponseDto> {
    return this.consultingService.create(req.user.id, createDto);
  }

  @Get('me')
  @ApiOperation({ summary: '내 상담 요청 목록 조회' })
  @ApiResponse({ status: 200, description: '상담 요청 목록', type: [ConsultingRequestResponseDto] })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findMine(@Request() req): Promise<ConsultingRequestResponseDto[]> {
    return this.consultingService.findMine(req.user.id);
  }
}
