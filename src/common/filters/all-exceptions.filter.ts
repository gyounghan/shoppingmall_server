import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * 모든 예외를 잡는 필터 (HttpException이 아닌 예외 포함)
 * TypeORM 오류, 네트워크 오류 등 비 HTTP 예외가 스택 트레이스 없이 처리됨
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  private readonly isProduction = process.env.NODE_ENV === 'production';

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // HttpException이면 원래 상태코드 사용
    if (exception instanceof HttpException) {
      // HttpExceptionFilter에서 처리하므로 여기까지 오지 않아야 하지만 fallback
      const status = exception.getStatus();
      response.status(status).json({
        success: false,
        statusCode: status,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // 비 HTTP 예외 — 500 Internal Server Error
    const errorMessage = exception instanceof Error ? exception.message : 'Internal Server Error';
    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error(
      `[${request.method}] ${request.url} — Unhandled Exception: ${errorMessage}`,
      stack,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: this.isProduction ? '서버 내부 오류가 발생했습니다.' : errorMessage,
      timestamp: new Date().toISOString(),
    });
  }
}
