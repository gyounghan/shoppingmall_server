import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { SimulatorType } from '../entities/simulator-set.entity';

export class QuerySimulatorSetDto {
  @ApiPropertyOptional({
    description: '시뮬레이터 타입 필터',
    enum: SimulatorType,
    example: SimulatorType.FISHING_VESSEL,
  })
  @IsOptional()
  @IsEnum(SimulatorType)
  type?: SimulatorType;

  @ApiPropertyOptional({ description: '검색어 (세트명)', example: '바다낚시' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: '활성화 상태 필터', example: true })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: '페이지 번호', example: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: '페이지당 항목 수', example: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  take?: number;
}
