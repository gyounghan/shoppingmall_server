import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import * as Joi from 'joi';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { BrandsModule } from './brands/brands.module';
import { AuthModule } from './auth/auth.module';
import { CartModule } from './cart/cart.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { CategoriesModule } from './categories/categories.module';
import { Product } from './products/entities/product.entity';
import { Brand } from './brands/entities/brand.entity';
import { User } from './auth/entities/user.entity';
import { RefreshToken } from './auth/entities/refresh-token.entity';
import { Category } from './categories/entities/category.entity';
import { ProductImage } from './products/entities/product-image.entity';
import { ProductOption } from './products/entities/product-option.entity';
import { ProductCompatibility } from './products/entities/product-compatibility.entity';
import { ProductRecommendation } from './products/entities/product-recommendation.entity';
import { ProductSeries } from './products/entities/product-series.entity';
import { ProductCompanionGroup } from './products/entities/product-companion-group.entity';
import { ProductCompanionItem } from './products/entities/product-companion-item.entity';
import { CartItem } from './cart/entities/cart-item.entity';
import { WishlistItem } from './wishlist/entities/wishlist-item.entity';
import { SimulatorSet } from './simulator/entities/simulator-set.entity';
import { SimulatorSetItem } from './simulator/entities/simulator-set-item.entity';
import { ConsultingRequest } from './consulting/entities/consulting-request.entity';
import { UsabilityServiceRequest } from './usability-service/entities/usability-service-request.entity';
import { Order } from './orders/entities/order.entity';
import { OrderItem } from './orders/entities/order-item.entity';
import { Payment } from './payments/entities/payment.entity';
import { envVariableKeys } from './common/env-variable-keys';
import { SimulatorModule } from './simulator/simulator.module';
import { ConsultingModule } from './consulting/consulting.module';
import { UsabilityServiceModule } from './usability-service/usability-service.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { HealthModule } from './health/health.module';
import { ReviewsModule } from './reviews/reviews.module';
import { Review } from './reviews/entities/review.entity';
import { ReviewReply } from './reviews/entities/review-reply.entity';
import { InquiriesModule } from './inquiries/inquiries.module';
import { ProductInquiry } from './inquiries/entities/product-inquiry.entity';
import { ProductInquiryAnswer } from './inquiries/entities/product-inquiry-answer.entity';
import { FeaturedProduct } from './featured-products/entities/featured-product.entity';
import { FeaturedProductsModule } from './featured-products/featured-products.module';
import { Lecture } from './lectures/entities/lecture.entity';
import { LecturesModule } from './lectures/lectures.module';
import { Faq } from './faqs/entities/faq.entity';
import { FaqsModule } from './faqs/faqs.module';
import { Notice } from './notices/entities/notice.entity';
import { NoticesModule } from './notices/notices.module';
import { SiteVisit } from './stats/entities/site-visit.entity';
import { StatsModule } from './stats/stats.module';
import { HttpLoggingMiddleware } from './common/middleware/http-logging.middleware';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'global',
        ttl: 60000,
        limit: 100,
      },
    ]),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        DB_TYPE: Joi.string().default('mysql'),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(3306),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),
        PORT: Joi.number().default(3500),
        NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
        CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
        JWT_SECRET: Joi.string().min(16).required(),
        JWT_ACCESS_EXPIRES: Joi.string().default('15m'),
        JWT_REFRESH_EXPIRES: Joi.string().default('7d'),
      }),
    }),
    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        type: configService.get<string>(envVariableKeys.dbType) as 'mysql',
        host: configService.get<string>(envVariableKeys.dbHost),
        port: configService.get<number>(envVariableKeys.dbPort),
        username: configService.get<string>(envVariableKeys.dbUsername),
        password: configService.get<string>(envVariableKeys.dbPassword),
        database: configService.get<string>(envVariableKeys.dbDatabase),
        entities: [
          Product,
          Brand,
          User,
          RefreshToken,
          Category,
          ProductImage,
          ProductOption,
          ProductCompatibility,
          ProductRecommendation,
          ProductSeries,
          ProductCompanionGroup,
          ProductCompanionItem,
          CartItem,
          WishlistItem,
          SimulatorSet,
          SimulatorSetItem,
          ConsultingRequest,
          UsabilityServiceRequest,
          Order,
          OrderItem,
          Payment,
          Review,
          ReviewReply,
          ProductInquiry,
          ProductInquiryAnswer,
          FeaturedProduct,
          Lecture,
          Faq,
          Notice,
          SiteVisit,
        ],
        synchronize: configService.get<string>(envVariableKeys.nodeEnv) !== 'production',
        logging: true,
        extra: {
          connectionLimit: 10,
          maxIdle: 5,
          idleTimeout: 30000,
        },
      }),
      inject: [ConfigService],
    }),
    ProductsModule,
    BrandsModule,
    AuthModule,
    CartModule,
    WishlistModule,
    CategoriesModule,
    SimulatorModule,
    ConsultingModule,
    UsabilityServiceModule,
    OrdersModule,
    PaymentsModule,
    ReviewsModule,
    InquiriesModule,
    HealthModule,
    FeaturedProductsModule,
    LecturesModule,
    FaqsModule,
    NoticesModule,
    StatsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(HttpLoggingMiddleware).forRoutes('*');
  }
}

