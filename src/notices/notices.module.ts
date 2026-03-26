import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notice } from './entities/notice.entity';
import { NoticesRepository } from './repositories/notices.repository';
import { NoticesService } from './notices.service';
import { NoticesController } from './notices.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Notice])],
  providers: [NoticesService, NoticesRepository],
  controllers: [NoticesController],
})
export class NoticesModule {}
