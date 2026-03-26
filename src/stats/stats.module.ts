import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { SiteVisit } from './entities/site-visit.entity';
import { Product } from '../products/entities/product.entity';
import { ConsultingRequest } from '../consulting/entities/consulting-request.entity';
import { Order } from '../orders/entities/order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SiteVisit, Product, ConsultingRequest, Order])],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
