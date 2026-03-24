import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * 애플리케이션 기본 예외 클래스
 *
 * 왜 만드는가?
 * - NestJS 기본 예외(NotFoundException 등)는 HTTP 상태코드만 표현
 * - 실무에서는 errorCode가 필요 (프론트엔드에서 에러 종류 구분)
 * - 일관된 에러 응답 포맷 보장
 *
 * 사용 예시:
 *   throw new AppException('PRODUCT_NOT_FOUND', '상품을 찾을 수 없습니다.', HttpStatus.NOT_FOUND);
 */
export class AppException extends HttpException {
  readonly errorCode: string;

  constructor(errorCode: string, message: string, status: HttpStatus) {
    super({ errorCode, message }, status);
    this.errorCode = errorCode;
  }
}
