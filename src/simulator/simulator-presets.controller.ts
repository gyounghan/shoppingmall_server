import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SimulatorService } from './simulator.service';
import { SimulatorSetResponseDto } from './dto/simulator-set-response.dto';
import { SimulatorType } from './entities/simulator-set.entity';

@ApiTags('시뮬레이터')
@Controller('simulator/presets')
export class SimulatorPresetsController {
  constructor(private readonly simulatorService: SimulatorService) {}

  @Get()
  @ApiOperation({
    summary: '명장 추천 세트 목록 조회 (공개)',
    description: '관리자가 등록한 어선용/레저용 추천 시뮬레이터 세트를 인증 없이 조회합니다.',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: SimulatorType,
    description: '타입 필터 (생략 시 전체)',
  })
  @ApiResponse({ status: 200, description: '추천 세트 목록', type: [SimulatorSetResponseDto] })
  async findPresets(
    @Query('type') type?: SimulatorType,
  ): Promise<SimulatorSetResponseDto[]> {
    return this.simulatorService.findPresets(type);
  }
}
