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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SimulatorService } from './simulator.service';
import { CreateSimulatorSetDto } from './dto/create-simulator-set.dto';
import { UpdateSimulatorSetDto } from './dto/update-simulator-set.dto';
import { QuerySimulatorSetDto } from './dto/query-simulator-set.dto';
import {
  PaginatedSimulatorSetResponseDto,
  SimulatorSetResponseDto,
} from './dto/simulator-set-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('시뮬레이터')
@ApiBearerAuth()
@Controller('simulator/sets')
@UseGuards(JwtAuthGuard)
export class SimulatorController {
  constructor(private readonly simulatorService: SimulatorService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '시뮬레이터 세트 생성' })
  @ApiResponse({ status: 201, description: '세트 생성 성공', type: SimulatorSetResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async create(
    @Request() req,
    @Body() createDto: CreateSimulatorSetDto,
  ): Promise<SimulatorSetResponseDto> {
    return this.simulatorService.create(req.user.id, req.user.role, createDto);
  }

  @Get()
  @ApiOperation({ summary: '시뮬레이터 세트 목록 조회' })
  @ApiResponse({ status: 200, description: '세트 목록 반환', type: PaginatedSimulatorSetResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findAll(
    @Request() req,
    @Query() queryDto: QuerySimulatorSetDto,
  ): Promise<PaginatedSimulatorSetResponseDto> {
    return this.simulatorService.findAll(req.user.id, queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '시뮬레이터 세트 상세 조회' })
  @ApiParam({ name: 'id', description: '세트 ID' })
  @ApiResponse({ status: 200, description: '세트 상세 정보', type: SimulatorSetResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 404, description: '세트를 찾을 수 없음' })
  async findOne(@Request() req, @Param('id') id: string): Promise<SimulatorSetResponseDto> {
    return this.simulatorService.findOne(req.user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '시뮬레이터 세트 수정' })
  @ApiParam({ name: 'id', description: '세트 ID' })
  @ApiResponse({ status: 200, description: '세트 수정 성공', type: SimulatorSetResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 404, description: '세트를 찾을 수 없음' })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateDto: UpdateSimulatorSetDto,
  ): Promise<SimulatorSetResponseDto> {
    return this.simulatorService.update(req.user.id, id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '시뮬레이터 세트 삭제' })
  @ApiParam({ name: 'id', description: '세트 ID' })
  @ApiResponse({ status: 204, description: '세트 삭제 성공' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 404, description: '세트를 찾을 수 없음' })
  async remove(@Request() req, @Param('id') id: string): Promise<void> {
    return this.simulatorService.remove(req.user.id, id);
  }
}
