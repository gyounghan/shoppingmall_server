import {
  BadRequestException,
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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';
import { OrdersService } from './orders.service';
import { CreateOrderDto, CreateGuestOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { PurchasedProductResponseDto } from './dto/purchased-product-response.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';

@ApiTags('주문')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '전체 주문 목록 조회 (관리자)' })
  @ApiResponse({ status: 200, description: '주문 목록 반환' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 없음 (관리자만)' })
  async findAll(@Query() query: QueryOrderDto): Promise<PaginatedResponseDto<OrderResponseDto>> {
    return this.ordersService.findAll(query);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '주문 상태 변경 (관리자)' })
  @ApiParam({ name: 'id', description: '주문 ID' })
  @ApiResponse({ status: 200, description: '상태 변경 성공', type: OrderResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 없음 (관리자만)' })
  @ApiResponse({ status: 404, description: '주문을 찾을 수 없음' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ): Promise<OrderResponseDto> {
    return this.ordersService.updateStatus(id, dto);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '주문 생성 (회원)' })
  @ApiResponse({ status: 201, description: '주문 생성 성공', type: OrderResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async create(
    @Request() req,
    @Body() createDto: CreateOrderDto,
  ): Promise<OrderResponseDto> {
    return this.ordersService.create(req.user.id, createDto);
  }

  @Post('guest')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '주문 생성 (비회원)' })
  @ApiResponse({ status: 201, description: '비회원 주문 생성 성공', type: OrderResponseDto })
  async createGuest(@Body() createDto: CreateGuestOrderDto): Promise<OrderResponseDto> {
    return this.ordersService.create(null, createDto);
  }

  @Get('guest/:orderId')
  @ApiOperation({ summary: '비회원 주문 조회' })
  @ApiParam({ name: 'orderId', description: '주문 ID' })
  @ApiQuery({ name: 'email', required: true, description: '주문 시 입력한 이메일' })
  @ApiResponse({ status: 200, description: '주문 정보 반환', type: OrderResponseDto })
  @ApiResponse({ status: 400, description: 'email 파라미터 누락' })
  @ApiResponse({ status: 404, description: '주문을 찾을 수 없음' })
  async findGuestOrder(
    @Param('orderId') orderId: string,
    @Query('email') email: string,
  ): Promise<OrderResponseDto> {
    if (!email?.trim()) {
      throw new BadRequestException('email 쿼리 파라미터가 필요합니다.');
    }
    return this.ordersService.findByGuestOrderId(orderId, email.trim());
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '내 주문 목록 조회' })
  @ApiResponse({ status: 200, description: '주문 목록 반환', type: [OrderResponseDto] })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findMine(@Request() req): Promise<OrderResponseDto[]> {
    return this.ordersService.findMine(req.user.id);
  }

  @Get('me/products')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '내가 구매한 제품 목록 조회 (결제 완료 주문 기준, 페이지네이션)' })
  @ApiQuery({ name: 'page', required: false, description: '페이지 번호 (기본 1)' })
  @ApiQuery({ name: 'take', required: false, description: '페이지 크기 (기본 5, 최대 20)' })
  @ApiResponse({ status: 200, description: '구매 제품 목록', type: PurchasedProductResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findPurchasedProducts(
    @Request() req,
    @Query('page') page = '1',
    @Query('take') take = '5',
  ): Promise<PaginatedResponseDto<PurchasedProductResponseDto>> {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const takeNum = Math.min(20, Math.max(1, parseInt(take, 10) || 5));
    return this.ordersService.findPurchasedProducts(req.user.id, pageNum, takeNum);
  }
}
