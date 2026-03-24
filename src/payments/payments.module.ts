import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { Payment } from './entities/payment.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { PaymentsRepository } from './repositories/payments.repository';
import { InicisService } from './services/inicis.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Order, OrderItem]),
    ScheduleModule.forRoot(),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, PaymentsRepository, InicisService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
