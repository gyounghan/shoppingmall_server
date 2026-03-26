import {
  Body,
  Controller,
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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ConsultingService } from './consulting.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { CreateConsultingRequestDto } from './dto/create-consulting-request.dto';
import { UpdateConsultingRequestDto } from './dto/update-consulting-request.dto';
import { ConsultingRequestResponseDto } from './dto/consulting-request-response.dto';
import { QueryConsultingDto } from './dto/query-consulting.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';

@ApiTags('상담')
@ApiBearerAuth()
@Controller('consulting')
@UseGuards(JwtAuthGuard)
export class ConsultingController {
  constructor(private readonly consultingService: ConsultingService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '전체 상담 요청 목록 조회 (관리자)' })
  @ApiResponse({ status: 200, description: '상담 요청 목록 반환' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 없음 (관리자만)' })
  async findAll(@Query() query: QueryConsultingDto): Promise<PaginatedResponseDto<ConsultingRequestResponseDto>> {
    return this.consultingService.findAll(query);
  }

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

  @Patch(':id')
  @ApiOperation({ summary: '상담 요청 수정 (PENDING 상태만 가능)' })
  @ApiResponse({ status: 200, description: '수정 성공', type: ConsultingRequestResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '수정 불가 상태' })
  @ApiResponse({ status: 404, description: '요청 없음' })
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateDto: UpdateConsultingRequestDto,
  ): Promise<ConsultingRequestResponseDto> {
    return this.consultingService.update(id, req.user.id, updateDto);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: '상담 상태 변경 (관리자)' })
  @ApiResponse({ status: 200, description: '상태 변경 성공', type: ConsultingRequestResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 없음 (관리자만)' })
  @ApiResponse({ status: 404, description: '요청 없음' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ): Promise<ConsultingRequestResponseDto> {
    return this.consultingService.updateStatus(id, body.status);
  }
}
