import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto, SortField } from './dto/query-product.dto';
import {
  ProductResponseDto,
  PaginatedProductResponseDto,
  ProductDetailResponseDto,
} from './dto/product-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

@ApiTags('상품')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: '상품 생성 (관리자)' })
  @ApiResponse({ status: 201, description: '상품 생성 성공', type: ProductResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 부족' })
  async create(
    @Body() createProductDto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.create(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: '상품 목록 조회' })
  @ApiResponse({ status: 200, description: '상품 목록 반환', type: PaginatedProductResponseDto })
  async findAll(
    @Query() queryDto: QueryProductDto,
  ): Promise<PaginatedProductResponseDto> {
    return this.productsService.findAll(queryDto);
  }

  @Get('top')
  @ApiOperation({ summary: '인기 상품 조회' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: '조회할 상품 수 (기본: 5)' })
  @ApiQuery({ name: 'sortBy', required: false, enum: SortField, description: '정렬 기준' })
  @ApiResponse({ status: 200, description: '인기 상품 목록 반환', type: [ProductResponseDto] })
  async getTopProducts(
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: SortField,
  ): Promise<ProductResponseDto[]> {
    const limitNum = Math.min(100, Math.max(1, limit ? parseInt(limit.toString(), 10) : 5));
    return this.productsService.getTopProducts(limitNum, sortBy);
  }

  @Get('brand/:brandId')
  @ApiOperation({ summary: '브랜드별 상품 조회' })
  @ApiParam({ name: 'brandId', description: '브랜드 ID' })
  @ApiResponse({ status: 200, description: '브랜드별 상품 목록', type: PaginatedProductResponseDto })
  async getProductsByBrand(
    @Param('brandId') brandId: string,
    @Query() queryDto: QueryProductDto,
  ): Promise<PaginatedProductResponseDto> {
    return this.productsService.getProductsByBrand(brandId, queryDto);
  }

  @Get('category/:categoryId')
  @ApiOperation({ summary: '카테고리별 상품 조회' })
  @ApiParam({ name: 'categoryId', description: '카테고리 ID' })
  @ApiResponse({ status: 200, description: '카테고리별 상품 목록', type: PaginatedProductResponseDto })
  async getProductsByCategory(
    @Param('categoryId') categoryId: string,
    @Query() queryDto: QueryProductDto,
  ): Promise<PaginatedProductResponseDto> {
    return this.productsService.getProductsByCategory(categoryId, queryDto);
  }

  @Get('main-category/:mainCategoryId')
  @ApiOperation({ summary: '메인 카테고리별 상품 조회' })
  @ApiParam({ name: 'mainCategoryId', description: '메인 카테고리 ID (UUID)' })
  @ApiResponse({ status: 200, description: '메인 카테고리별 상품 목록', type: PaginatedProductResponseDto })
  async getProductsByMainCategory(
    @Param('mainCategoryId', ParseUUIDPipe) mainCategoryId: string,
    @Query() queryDto: QueryProductDto,
  ): Promise<PaginatedProductResponseDto> {
    return this.productsService.getProductsByMainCategory(
      mainCategoryId,
      queryDto,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: '상품 상세 조회' })
  @ApiParam({ name: 'id', description: '상품 ID (UUID)' })
  @ApiResponse({ status: 200, description: '상품 상세 정보', type: ProductDetailResponseDto })
  @ApiResponse({ status: 404, description: '상품을 찾을 수 없음' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProductDetailResponseDto> {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '상품 수정 (관리자)' })
  @ApiParam({ name: 'id', description: '상품 ID (UUID)' })
  @ApiResponse({ status: 200, description: '상품 수정 성공', type: ProductResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 부족' })
  @ApiResponse({ status: 404, description: '상품을 찾을 수 없음' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProductDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: '상품 삭제 (관리자)' })
  @ApiParam({ name: 'id', description: '상품 ID (UUID)' })
  @ApiResponse({ status: 204, description: '상품 삭제 성공' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 부족' })
  @ApiResponse({ status: 404, description: '상품을 찾을 수 없음' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.productsService.remove(id);
  }

  // ─── 장비 연결 관계 (A↔B) ──────────────────────────────────────────────

  @Get(':id/recommendations')
  @ApiOperation({ summary: '장비 연결 목록 조회' })
  @ApiParam({ name: 'id', description: '상품 ID' })
  @ApiResponse({ status: 200, description: '연결 장비 목록' })
  async getRecommendations(@Param('id') id: string) {
    return this.productsService.getRecommendations(id);
  }

  @Post(':id/recommendations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: '장비 연결 추가 (관리자)' })
  @ApiParam({ name: 'id', description: '상품 ID' })
  @ApiResponse({ status: 201, description: '연결 추가 성공' })
  async addRecommendation(
    @Param('id') id: string,
    @Body() body: { recommendedProductId: string },
  ) {
    return this.productsService.addRecommendation(id, body.recommendedProductId);
  }

  @Delete(':id/recommendations/:recId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: '장비 연결 삭제 (관리자)' })
  async removeRecommendation(
    @Param('id') id: string,
    @Param('recId') recId: string,
  ): Promise<void> {
    return this.productsService.removeRecommendation(id, recId);
  }

  // ─── 시리즈 관리 ──────────────────────────────────────────────────────────

  @Get('series')
  @ApiOperation({ summary: '전체 시리즈 목록 조회' })
  getAllSeries() {
    return this.productsService.getAllSeries();
  }

  @Post('series')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: '시리즈 생성 (관리자)' })
  createSeries(@Body() body: { name: string; slug?: string }) {
    return this.productsService.createSeries(body.name, body.slug);
  }

  @Delete('series/:seriesId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: '시리즈 삭제 (관리자)' })
  async deleteSeries(@Param('seriesId') seriesId: string): Promise<void> {
    return this.productsService.deleteSeries(seriesId);
  }

  @Patch(':id/series')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '제품에 시리즈 지정 (관리자)', description: 'seriesId: null 이면 해제' })
  assignSeries(
    @Param('id') id: string,
    @Body() body: { seriesId: string | null },
  ) {
    return this.productsService.assignSeries(id, body.seriesId);
  }

  // ─── 옵션(모델) 관리 ──────────────────────────────────────────────────────

  @Get(':id/options')
  @ApiOperation({ summary: '상품 옵션(모델) 목록 조회' })
  getOptions(@Param('id') id: string) {
    return this.productsService.getOptions(id);
  }

  @Post(':id/options')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: '상품 옵션(모델) 추가 (관리자)' })
  addOption(
    @Param('id') id: string,
    @Body() body: { name: string; price: number; order?: number },
  ) {
    return this.productsService.addOption(id, body.name, body.price, body.order ?? 0);
  }

  @Delete(':id/options/:optionId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: '상품 옵션(모델) 삭제 (관리자)' })
  async removeOption(
    @Param('id') id: string,
    @Param('optionId') optionId: string,
  ): Promise<void> {
    return this.productsService.removeOption(id, optionId);
  }

  // ─── 같이 구매 그룹 관리 ──────────────────────────────────────────────────

  @Get(':id/companion-groups')
  @ApiOperation({ summary: '같이 구매 그룹 목록 조회' })
  getCompanionGroups(@Param('id') id: string) {
    return this.productsService.getCompanionGroups(id);
  }

  @Post(':id/companion-groups')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: '같이 구매 그룹 추가 (관리자)' })
  addCompanionGroup(
    @Param('id') id: string,
    @Body() body: { label: string; isRequired: boolean; order: number },
  ) {
    return this.productsService.addCompanionGroup(id, body.label, body.isRequired, body.order ?? 0);
  }

  @Patch(':id/companion-groups/:groupId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '같이 구매 그룹 수정 (관리자)' })
  updateCompanionGroup(
    @Param('groupId') groupId: string,
    @Body() body: { label: string; isRequired: boolean; order: number },
  ) {
    return this.productsService.updateCompanionGroup(groupId, body.label, body.isRequired, body.order ?? 0);
  }

  @Delete(':id/companion-groups/:groupId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: '같이 구매 그룹 삭제 (관리자)' })
  async removeCompanionGroup(
    @Param('id') id: string,
    @Param('groupId') groupId: string,
  ): Promise<void> {
    return this.productsService.removeCompanionGroup(id, groupId);
  }

  @Post(':id/companion-groups/:groupId/items')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: '같이 구매 아이템 추가 (관리자)' })
  addCompanionItem(
    @Param('groupId') groupId: string,
    @Body() body: { companionProductId: string; order?: number },
  ) {
    return this.productsService.addCompanionItem(groupId, body.companionProductId, body.order ?? 0);
  }

  @Delete(':id/companion-groups/:groupId/items/:itemId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: '같이 구매 아이템 삭제 (관리자)' })
  async removeCompanionItem(
    @Param('groupId') groupId: string,
    @Param('itemId') itemId: string,
  ): Promise<void> {
    return this.productsService.removeCompanionItem(groupId, itemId);
  }
}
