import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { BrandsService } from './brands.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { QueryBrandDto } from './dto/query-brand.dto';
import { BrandResponseDto } from './dto/brand-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

@ApiTags('브랜드')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: '브랜드 생성 (관리자)' })
  @ApiResponse({ status: 201, description: '브랜드 생성 성공', type: BrandResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 부족' })
  async create(@Body() createBrandDto: CreateBrandDto): Promise<BrandResponseDto> {
    return this.brandsService.create(createBrandDto);
  }

  @Get()
  @ApiOperation({ summary: '브랜드 목록 조회' })
  @ApiResponse({ status: 200, description: '브랜드 목록 반환', type: [BrandResponseDto] })
  async findAll(@Query() queryDto: QueryBrandDto): Promise<BrandResponseDto[]> {
    return this.brandsService.findAll(queryDto);
  }

  @Get(':idOrSlug')
  @ApiOperation({ summary: '브랜드 상세 조회' })
  @ApiParam({ name: 'idOrSlug', description: '브랜드 ID 또는 슬러그' })
  @ApiResponse({ status: 200, description: '브랜드 상세 정보', type: BrandResponseDto })
  @ApiResponse({ status: 404, description: '브랜드를 찾을 수 없음' })
  async findOne(
    @Param('idOrSlug') idOrSlug: string,
  ): Promise<BrandResponseDto> {
    return this.brandsService.findOne(idOrSlug);
  }

  @Patch(':idOrSlug')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '브랜드 수정 (관리자)' })
  @ApiParam({ name: 'idOrSlug', description: '브랜드 ID 또는 슬러그' })
  @ApiResponse({ status: 200, description: '브랜드 수정 성공', type: BrandResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 부족' })
  @ApiResponse({ status: 404, description: '브랜드를 찾을 수 없음' })
  async update(
    @Param('idOrSlug') idOrSlug: string,
    @Body() updateBrandDto: UpdateBrandDto,
  ): Promise<BrandResponseDto> {
    return this.brandsService.update(idOrSlug, updateBrandDto);
  }

  @Delete(':idOrSlug')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: '브랜드 삭제 (관리자)' })
  @ApiParam({ name: 'idOrSlug', description: '브랜드 ID 또는 슬러그' })
  @ApiResponse({ status: 204, description: '브랜드 삭제 성공' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 부족' })
  @ApiResponse({ status: 404, description: '브랜드를 찾을 수 없음' })
  async remove(@Param('idOrSlug') idOrSlug: string): Promise<void> {
    return this.brandsService.remove(idOrSlug);
  }
}
