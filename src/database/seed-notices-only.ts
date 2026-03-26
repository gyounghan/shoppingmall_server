import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { getDataSourceToken } from '@nestjs/typeorm';
import { seedNotices } from '../notices/notices.seed';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get<DataSource>(getDataSourceToken());
  try {
    await seedNotices(dataSource);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await app.close();
  }
}
bootstrap();
