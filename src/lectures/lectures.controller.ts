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
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { LecturesService } from './lectures.service';
import { CreateLectureDto } from './dto/create-lecture.dto';
import { UpdateLectureDto } from './dto/update-lecture.dto';
import { QueryLectureDto } from './dto/query-lecture.dto';
import { LectureResponseDto } from './dto/lecture-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';

@ApiTags('강의실')
@Controller('lectures')
export class LecturesController {
  constructor(private readonly lecturesService: LecturesService) {}

  @Get()
  @ApiOperation({ summary: '강의 목록 조회 (누구나, 주제 필터 가능)' })
  @ApiResponse({ status: 200, description: '강의 목록 반환' })
  async findAll(@Query() query: QueryLectureDto): Promise<PaginatedResponseDto<LectureResponseDto>> {
    return this.lecturesService.findAll(query);
  }

  @Get('topics')
  @ApiOperation({ summary: '강의 주제 목록 조회 (필터용)' })
  @ApiResponse({ status: 200, description: '주제 목록 반환' })
  async findTopics(): Promise<string[]> {
    return this.lecturesService.findTopics();
  }

  @Get(':id')
  @ApiOperation({ summary: '강의 단건 조회 (조회수 증가)' })
  @ApiParam({ name: 'id', description: '강의 ID' })
  @ApiResponse({ status: 200, description: '강의 상세 반환', type: LectureResponseDto })
  @ApiResponse({ status: 404, description: '강의 없음' })
  async findOne(@Param('id') id: string): Promise<LectureResponseDto> {
    return this.lecturesService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '강의 등록 (관리자)' })
  @ApiResponse({ status: 201, description: '강의 등록 성공', type: LectureResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '관리자만 가능' })
  async create(@Body() dto: CreateLectureDto): Promise<LectureResponseDto> {
    return this.lecturesService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '강의 수정 (관리자)' })
  @ApiParam({ name: 'id', description: '강의 ID' })
  @ApiResponse({ status: 200, description: '수정 성공', type: LectureResponseDto })
  @ApiResponse({ status: 404, description: '강의 없음' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateLectureDto,
  ): Promise<LectureResponseDto> {
    return this.lecturesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '강의 삭제 (관리자)' })
  @ApiParam({ name: 'id', description: '강의 ID' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  @ApiResponse({ status: 404, description: '강의 없음' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.lecturesService.remove(id);
  }
}
