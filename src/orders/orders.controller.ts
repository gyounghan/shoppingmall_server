import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrdersService } from './orders.service';
import { CreateOrderDto, CreateGuestOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';

@ApiTags('주문')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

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
}
