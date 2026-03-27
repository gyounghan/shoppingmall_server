import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SimulatorSet, SimulatorPresetKey, SimulatorType } from '../entities/simulator-set.entity';
import { SimulatorSetItem } from '../entities/simulator-set-item.entity';

export class SimulatorSetResponseDto {
  @ApiProperty({ description: '시뮬레이터 세트 ID' })
  id: string;

  @ApiPropertyOptional({ description: '사용자 ID' })
  userId?: string;

  @ApiPropertyOptional({ description: '작성자 이름' })
  userName?: string;

  @ApiPropertyOptional({ description: '시뮬레이터 타입', enum: SimulatorType })
  type?: SimulatorType;

  @ApiProperty({ description: '세트명', example: '바다낚시 입문 세트' })
  name: string;

  @ApiProperty({ description: '세트 설명', nullable: true })
  description: string | null;

  @ApiPropertyOptional({ description: '프리셋 키', enum: SimulatorPresetKey })
  presetKey?: SimulatorPresetKey;

  @ApiProperty({ description: '활성화 여부' })
  isActive: boolean;

  @ApiProperty({ description: '세트 구성 상품 목록' })
  items: {
    id: string;
    productId: string;
    productName: string | null;
    productImage: string | null;
    categoryId: string;
    categoryName: string | null;
    categorySlug: string | null;
  }[];

  @ApiProperty({ description: '생성일' })
  createdAt: Date;

  @ApiProperty({ description: '수정일' })
  updatedAt: Date;

  constructor(simulatorSet: SimulatorSet, items: SimulatorSetItem[]) {
    this.id = simulatorSet.id;
    this.userId = simulatorSet.userId;
    this.userName = simulatorSet.user?.name;
    this.type = simulatorSet.type;
    this.name = simulatorSet.name;
    this.description = simulatorSet.description;
    this.presetKey = simulatorSet.presetKey;
    this.isActive = simulatorSet.isActive;
    this.items = items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.product?.name ?? null,
      productImage: item.product?.image ?? null,
      categoryId: item.categoryId,
      categoryName: item.category?.name ?? null,
      categorySlug: item.category?.slug ?? null,
    }));
    this.createdAt = simulatorSet.createdAt;
    this.updatedAt = simulatorSet.updatedAt;
  }
}

export class PaginatedSimulatorSetResponseDto {
  @ApiProperty({ description: '시뮬레이터 세트 목록', type: [SimulatorSetResponseDto] })
  data: SimulatorSetResponseDto[];

  @ApiProperty({ description: '전체 세트 수', example: 10 })
  total: number;

  @ApiProperty({ description: '현재 페이지', example: 1 })
  page: number;

  @ApiProperty({ description: '페이지당 항목 수', example: 20 })
  take: number;

  @ApiProperty({ description: '전체 페이지 수', example: 1 })
  totalPages: number;

  constructor(
    data: SimulatorSetResponseDto[],
    total: number,
    page: number,
    take: number,
  ) {
    this.data = data;
    this.total = total;
    this.page = page;
    this.take = take;
    this.totalPages = Math.ceil(total / take);
  }
}
