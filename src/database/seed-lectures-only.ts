import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { getDataSourceToken } from '@nestjs/typeorm';
import { seedLectures } from '../lectures/lectures.seed';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get<DataSource>(getDataSourceToken());

  try {
    console.log('\n===== 강의 시드 시작 =====\n');
    await seedLectures(dataSource);
    console.log('\n===== 강의 시드 완료 =====\n');
  } catch (error) {
    console.error('오류:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();
