import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

@ApiTags('결제')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '결제 생성' })
  @ApiResponse({ status: 201, description: '결제 생성 성공', type: PaymentResponseDto })
  async create(@Body() createPaymentDto: CreatePaymentDto): Promise<PaymentResponseDto> {
    return this.paymentsService.create(createPaymentDto);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: '주문별 결제 목록 조회' })
  @ApiParam({ name: 'orderId', description: '주문 ID (UUID)' })
  @ApiResponse({ status: 200, description: '결제 목록 반환', type: [PaymentResponseDto] })
  async findByOrderId(
    @Param('orderId', ParseUUIDPipe) orderId: string,
  ): Promise<PaymentResponseDto[]> {
    return this.paymentsService.findByOrderId(orderId);
  }

  @Get(':id')
  @ApiOperation({ summary: '결제 상세 조회' })
  @ApiParam({ name: 'id', description: '결제 ID (UUID)' })
  @ApiResponse({ status: 200, description: '결제 상세 정보', type: PaymentResponseDto })
  @ApiResponse({ status: 404, description: '결제를 찾을 수 없음' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<PaymentResponseDto> {
    return this.paymentsService.findOne(id);
  }

  @Post(':id/refund')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '결제 환불 (관리자)' })
  @ApiParam({ name: 'id', description: '결제 ID (UUID)' })
  @ApiResponse({ status: 200, description: '환불 성공', type: PaymentResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 403, description: '권한 부족' })
  @ApiResponse({ status: 404, description: '결제를 찾을 수 없음' })
  async refund(@Param('id', ParseUUIDPipe) id: string): Promise<PaymentResponseDto> {
    return this.paymentsService.refund(id);
  }
}
