import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SimulatorType } from '../entities/simulator-set.entity';

class CreateSimulatorSetItemDto {
  @ApiProperty({ description: '상품 ID', example: 'uuid-string' })
  @IsString()
  productId: string;

  @ApiProperty({ description: '카테고리 ID', example: 'uuid-string' })
  @IsString()
  categoryId: string;
}

export class CreateSimulatorSetDto {
  @ApiProperty({
    description: '시뮬레이터 타입',
    enum: SimulatorType,
    example: SimulatorType.FISHING_VESSEL,
  })
  @IsEnum(SimulatorType)
  type: SimulatorType;

  @ApiProperty({ description: '시뮬레이터 세트명', example: '바다낚시 입문 세트', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({ description: '세트 설명', example: '초보자를 위한 바다낚시 장비 세트' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: '활성화 여부', example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ description: '세트 구성 상품 목록', type: [CreateSimulatorSetItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateSimulatorSetItemDto)
  items: CreateSimulatorSetItemDto[];
}

export { CreateSimulatorSetItemDto };
