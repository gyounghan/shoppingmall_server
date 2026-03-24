import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT가 있으면 검증하여 req.user를 세팅하고,
 * JWT가 없으면 req.user = null로 통과시킨다.
 * 비회원 장바구니/찜 등에서 사용.
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    // Authorization 헤더가 없으면 인증 없이 통과
    if (!authHeader) {
      request.user = null;
      return true;
    }

    // Authorization 헤더가 있으면 JWT 검증
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any) {
    // JWT 검증 실패 시에도 null로 통과 (비회원 처리)
    if (err || !user) {
      return null;
    }
    return user;
  }
}
