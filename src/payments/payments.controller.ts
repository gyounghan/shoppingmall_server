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
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PreparePaymentDto } from './dto/prepare-payment.dto';
import { PreparePaymentResponseDto } from './dto/prepare-payment-response.dto';
import { ApprovePaymentDto } from './dto/approve-payment.dto';
import { RefundPaymentDto } from './dto/refund-payment.dto';
import { WebhookPaymentDto } from './dto/webhook-payment.dto';
import { PaymentResponseDto } from './dto/payment-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('prepare')
  @HttpCode(HttpStatus.CREATED)
  async prepare(
    @Body() dto: PreparePaymentDto,
    @Req() req: any,
  ): Promise<PreparePaymentResponseDto> {
    const userId = req.user?.id;
    return this.paymentsService.prepare(dto, userId);
  }

  @Post('approve')
  @HttpCode(HttpStatus.OK)
  async approve(@Body() dto: ApprovePaymentDto): Promise<PaymentResponseDto> {
    return this.paymentsService.approve(dto);
  }

  @Post('webhook/inicis')
  @HttpCode(HttpStatus.OK)
  async webhook(@Body() dto: WebhookPaymentDto): Promise<{ status: string }> {
    await this.paymentsService.handleWebhook(dto);
    return { status: 'OK' };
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
  async findByOrderId(
    @Param('orderId', ParseUUIDPipe) orderId: string,
  ): Promise<PaymentResponseDto[]> {
    return this.paymentsService.findByOrderId(orderId);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<PaymentResponseDto> {
    return this.paymentsService.findOne(id);
  }
}
