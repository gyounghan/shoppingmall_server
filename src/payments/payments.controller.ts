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
  Req,
  ForbiddenException,
  Logger,
  Ip,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PaymentsService } from './payments.service';
import { PreparePaymentDto } from './dto/prepare-payment.dto';
import { PreparePaymentResponseDto } from './dto/prepare-payment-response.dto';
import { ApprovePaymentDto } from './dto/approve-payment.dto';
import { RefundPaymentDto } from './dto/refund-payment.dto';
import { WebhookPaymentDto } from './dto/webhook-payment.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { PaymentStatusResponseDto } from './dto/payment-status-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

/** KG이니시스 웹훅 허용 IP 대역 */
const INICIS_WEBHOOK_IPS = [
  '118.129.210.',
  '183.109.71.',
  '211.219.96.',
  '127.0.0.1',        // 로컬 테스트
  '::1',              // 로컬 IPv6
  '::ffff:127.0.0.1', // 로컬 IPv4-mapped
];

@Controller('payments')
export class PaymentsController {
  private readonly logger = new Logger(PaymentsController.name);

  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('prepare')
  @UseGuards(OptionalJwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async prepare(
    @Body() dto: PreparePaymentDto,
    @Req() req: any,
  ): Promise<PreparePaymentResponseDto> {
    const userId = req.user?.id;
    return this.paymentsService.prepare(dto, userId);
  }

  @Post('approve')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @HttpCode(HttpStatus.OK)
  async approve(@Body() dto: ApprovePaymentDto): Promise<PaymentResponseDto> {
    return this.paymentsService.approve(dto);
  }

  @Post('webhook/inicis')
  @HttpCode(HttpStatus.OK)
  async webhook(
    @Body() dto: WebhookPaymentDto,
    @Ip() ip: string,
  ): Promise<{ status: string }> {
    // IP 화이트리스트 검증
    const isAllowed = INICIS_WEBHOOK_IPS.some((prefix) => ip.startsWith(prefix));
    if (!isAllowed) {
      this.logger.warn(`웹훅 차단 - 허용되지 않은 IP: ${ip}`);
      throw new ForbiddenException('허용되지 않은 IP입니다.');
    }

    await this.paymentsService.handleWebhook(dto);
    return { status: 'OK' };
  }

  /**
   * 결제 상태 확인 — 프론트가 approve 응답을 못 받았을 때 결제 결과 재조회
   */
  @Get(':id/status')
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  async checkStatus(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<PaymentStatusResponseDto> {
    return this.paymentsService.checkStatus(id);
  }

  @Post(':id/refund')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async refund(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RefundPaymentDto,
  ): Promise<PaymentResponseDto> {
    return this.paymentsService.refund(id, dto);
  }

  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  async findByOrderId(
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @Req() req: any,
  ): Promise<PaymentResponseDto[]> {
    return this.paymentsService.findByOrderIdWithAuth(orderId, req.user.id, req.user.role);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ): Promise<PaymentResponseDto> {
    return this.paymentsService.findOneWithAuth(id, req.user.id, req.user.role);
  }
}
