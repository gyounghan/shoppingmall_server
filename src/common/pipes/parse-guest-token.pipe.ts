import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * X-Guest-Token 헤더 값 검증 파이프
 * - 값이 있으면 UUID v4 형식인지 확인
 * - 값이 없으면 그대로 통과 (undefined/null)
 */
@Injectable()
export class ParseGuestTokenPipe implements PipeTransform<string | undefined> {
  transform(value: string | undefined): string | undefined {
    if (!value) {
      return undefined;
    }
    if (!UUID_REGEX.test(value)) {
      throw new BadRequestException('유효하지 않은 게스트 토큰 형식입니다. UUID 형식이어야 합니다.');
    }
    return value;
  }
}
