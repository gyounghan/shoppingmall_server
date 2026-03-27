import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsabilityServiceService } from './usability-service.service';
import { CreateUsabilityServiceRequestDto } from './dto/create-usability-service-request.dto';
import { UpdateUsabilityServiceRequestDto } from './dto/update-usability-service-request.dto';
import { UsabilityServiceRequestResponseDto } from './dto/usability-service-request-response.dto';
import { UsabilityServiceRequestStatus } from './entities/usability-service-request.entity';

@ApiTags('사용성 서비스')
@ApiBearerAuth()
@Controller('usability-services')
@UseGuards(JwtAuthGuard)
export class UsabilityServiceController {
  constructor(private readonly usabilityServiceService: UsabilityServiceService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '사용성 서비스 요청 생성' })
  @ApiResponse({ status: 201, description: '서비스 요청 생성 성공', type: UsabilityServiceRequestResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async create(
    @Request() req,
    @Body() createDto: CreateUsabilityServiceRequestDto,
  ): Promise<UsabilityServiceRequestResponseDto> {
    return this.usabilityServiceService.create(req.user.id, createDto);
  }

  @Get('me')
  @ApiOperation({ summary: '내 서비스 요청 목록 조회' })
  @ApiResponse({ status: 200, description: '서비스 요청 목록', type: [UsabilityServiceRequestResponseDto] })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findMine(@Request() req): Promise<UsabilityServiceRequestResponseDto[]> {
    return this.usabilityServiceService.findMine(req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '서비스 요청 수정 (PENDING 상태만 가능)' })
  @ApiResponse({ status: 200, description: '수정 성공', type: UsabilityServiceRequestResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '수정 불가 상태' })
  @ApiResponse({ status: 404, description: '요청 없음' })
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: UpdateUsabilityServiceRequestDto,
  ): Promise<UsabilityServiceRequestResponseDto> {
    return this.usabilityServiceService.update(id, req.user.id, updateDto);
  }

  // ── 관리자 전용 ─────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: '[관리자] 전체 사용성 서비스 요청 조회' })
  @ApiResponse({ status: 200, type: [UsabilityServiceRequestResponseDto] })
  async findAll(): Promise<UsabilityServiceRequestResponseDto[]> {
    return this.usabilityServiceService.findAll();
  }

  @Patch(':id/status')
  @ApiOperation({ summary: '[관리자] 서비스 요청 상태 변경' })
  @ApiResponse({ status: 200, type: UsabilityServiceRequestResponseDto })
  @ApiResponse({ status: 404, description: '요청 없음' })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: UsabilityServiceRequestStatus,
  ): Promise<UsabilityServiceRequestResponseDto> {
    return this.usabilityServiceService.updateStatus(id, status);
  }
}
