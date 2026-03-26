import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductInquiry } from './entities/product-inquiry.entity';
import { ProductInquiryAnswer } from './entities/product-inquiry-answer.entity';
import { Product } from '../products/entities/product.entity';
import { InquiriesRepository } from './repositories/inquiries.repository';
import { InquiriesService } from './inquiries.service';
import { InquiriesController } from './inquiries.controller';
import { MyInquiriesController } from './my-inquiries.controller';
import { AllInquiriesController } from './all-inquiries.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProductInquiry, ProductInquiryAnswer, Product])],
  providers: [InquiriesService, InquiriesRepository],
  controllers: [InquiriesController, MyInquiriesController, AllInquiriesController],
})
export class InquiriesModule {}
