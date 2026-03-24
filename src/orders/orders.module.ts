import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Product } from '../products/entities/product.entity';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { OrdersRepository } from './repositories/orders.repository';

@Module({
  // TypeOrmModule.forFeature(): 이 모듈에서 사용할 엔티티 등록
  // DataSource는 TypeOrmModule이 루트에 등록되면 자동으로 주입 가능
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Payment, Product])],
  providers: [OrdersService, OrdersRepository],
  controllers: [OrdersController],
})
export class OrdersModule {}
