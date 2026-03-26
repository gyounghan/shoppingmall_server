import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { ReviewReply } from './entities/review-reply.entity';
import { Product } from '../products/entities/product.entity';
import { ReviewsRepository } from './repositories/reviews.repository';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';
import { MyReviewsController } from './my-reviews.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Review, ReviewReply, Product])],
  providers: [ReviewsService, ReviewsRepository],
  controllers: [ReviewsController, MyReviewsController],
})
export class ReviewsModule {}
