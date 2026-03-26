import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Faq } from './entities/faq.entity';
import { FaqsRepository } from './repositories/faqs.repository';
import { FaqsService } from './faqs.service';
import { FaqsController } from './faqs.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Faq])],
  providers: [FaqsService, FaqsRepository],
  controllers: [FaqsController],
})
export class FaqsModule {}
