import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteVisit } from './entities/site-visit.entity';
import { Product } from '../products/entities/product.entity';
import { ConsultingRequest } from '../consulting/entities/consulting-request.entity';
import { Order } from '../orders/entities/order.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(SiteVisit)
    private readonly siteVisitRepo: Repository<SiteVisit>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ConsultingRequest)
    private readonly consultingRepo: Repository<ConsultingRequest>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {}

  async getStats() {
    const [productCount, consultingCount, orderCount] = await Promise.all([
      this.productRepo.count({ where: { isActive: true } }),
      this.consultingRepo.count(),
      this.orderRepo.count(),
    ]);

    const today = new Date().toISOString().split('T')[0];
    const todayVisit = await this.siteVisitRepo.findOne({ where: { date: today } });

    // 전체 방문자 (7일 합계)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

    const recentVisits = await this.siteVisitRepo
      .createQueryBuilder('sv')
      .select('SUM(sv.count)', 'total')
      .where('sv.date >= :date', { date: sevenDaysAgoStr })
      .getRawOne();

    return {
      productCount,
      consultingCount,
      orderCount,
      todayVisitors: todayVisit?.count ?? 0,
      weeklyVisitors: Number(recentVisits?.total ?? 0),
    };
  }

  async recordVisit() {
    const today = new Date().toISOString().split('T')[0];
    let visit = await this.siteVisitRepo.findOne({ where: { date: today } });
    if (!visit) {
      visit = this.siteVisitRepo.create({ date: today, count: 1 });
    } else {
      visit.count += 1;
    }
    await this.siteVisitRepo.save(visit);
    return { date: today, count: visit.count };
  }
}
