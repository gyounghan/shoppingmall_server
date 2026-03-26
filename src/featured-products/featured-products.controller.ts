import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { FeaturedProductsService } from './featured-products.service';
import { CreateFeaturedProductDto } from './dto/create-featured-product.dto';
import { ReorderFeaturedProductsDto } from './dto/reorder-featured-products.dto';
import { FeaturedProductResponseDto } from './dto/featured-product-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

@ApiTags('소개 장비')
@Controller('featured-products')
export class FeaturedProductsController {
  constructor(private readonly service: FeaturedProductsService) {}

  @Get()
  @ApiOperation({ summary: '소개 장비 목록 조회 (공개)' })
  @ApiResponse({ status: 200, type: [FeaturedProductResponseDto] })
  findAll(): Promise<FeaturedProductResponseDto[]> {
    return this.service.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '소개 장비 등록 (관리자)' })
  @ApiResponse({ status: 201, type: FeaturedProductResponseDto })
  create(@Body() dto: CreateFeaturedProductDto): Promise<FeaturedProductResponseDto> {
    return this.service.create(dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '소개 장비 삭제 (관리자)' })
  remove(@Param('id') id: string): Promise<void> {
    return this.service.remove(id);
  }

  @Patch('reorder')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '소개 장비 순서 변경 (관리자)' })
  reorder(@Body() dto: ReorderFeaturedProductsDto): Promise<FeaturedProductResponseDto[]> {
    return this.service.reorder(dto);
  }
}
