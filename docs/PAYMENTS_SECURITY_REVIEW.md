# 결제/보안 점검 리포트

## 점검 범위
- 결제 도메인 중심: `payments.controller.ts`, `payments.service.ts`, `inicis.service.ts`, `payments.repository.ts`
- 전역 보안 설정: `main.ts`, `app.module.ts`, 인증/인가 가드

## 총평
- 전반 구조는 양호하며, 특히 트랜잭션 처리/동시성 제어/예외 구조는 잘 구성되어 있습니다.
- 다만 운영 관점에서는 **결제 승인/주문 소유권 검증** 관련 보안 보완이 필요합니다.

## 주요 이슈 (심각도 순)

### 1) [높음] 결제 승인 API 비인증 공개
- 현황: `POST /payments/approve`에 인증 가드가 없습니다.
- 위험: 제3자가 승인 시도를 반복 호출할 수 있어 공격면이 증가합니다.
- 근거 코드:
  - `server/src/payments/payments.controller.ts`의 `approve()` 엔드포인트
- 권장 조치:
  - `JwtAuthGuard` 적용 또는 서버 발급 1회성 승인 토큰(prepare 단계) 검증 추가
  - 승인 시도에 대한 추가 속도 제한(사용자/주문 기준) 도입

### 2) [높음] 결제 준비 시 주문 소유권 검증 누락(IDOR 위험)
- 현황: `prepare(dto, userId)`는 `userId`를 전달받지만, 주문 소유자 검증에 사용하지 않습니다.
- 위험: 로그인 사용자가 타인 `orderId`를 알고 있으면 결제 준비를 생성할 수 있습니다.
- 근거 코드:
  - `server/src/payments/payments.controller.ts`의 `prepare()`
  - `server/src/payments/payments.service.ts`의 `prepare()`
- 권장 조치:
  - 회원 주문은 `order.userId === req.user.id` 강제
  - 비회원 주문은 guest 검증 토큰/이메일+추가 검증으로 분리

### 3) [중간] 승인 응답 무결성 검증 부족
- 현황: 승인 시 서버 금액 검증은 있으나, PG 응답의 주문번호/금액/결제수단 일치 검증이 충분하지 않습니다.
- 위험: 경계 조건에서 잘못된 결제 매핑 가능성이 남습니다.
- 근거 코드:
  - `server/src/payments/payments.service.ts`의 `approve()`
- 권장 조치:
  - `result.MOID === order.orderNumber`
  - `Number(result.TotPrice) === Number(payment.amount)`
  - `result.payMethod === payment.paymentMethod` 검증 추가
  - 불일치 시 즉시 실패 처리 + 보안 로그

### 4) [중간] 웹훅 신뢰 모델 보완 필요
- 현황: IP prefix 화이트리스트 + 서명 검증 실패 시 개발환경 통과 가능.
- 위험: 운영 전환 설정 실수/프록시 환경에서 우회 가능성.
- 근거 코드:
  - `server/src/payments/payments.controller.ts`의 `webhook()`
  - `server/src/payments/payments.service.ts`의 `handleWebhook()`
- 권장 조치:
  - 서명 검증 실패 시 환경 무관 차단(최소 스테이징/프로덕션 강제)
  - 프록시 신뢰 체계 정리 후 실제 원본 IP 검증 방식 고도화
  - 웹훅 요청 원문 로깅(민감정보 마스킹) + 알림 연동

### 5) [낮음] 결제 상태 조회 엔드포인트 공개 범위 과다
- 현황: `GET /payments/:id/status`가 비인증 공개입니다.
- 위험: UUID 추측 난도는 높지만 최소권한 원칙에 어긋납니다.
- 근거 코드:
  - `server/src/payments/payments.controller.ts`의 `checkStatus()`
- 권장 조치:
  - 인증 + 주문 소유권 검증 적용
  - 최소한 주문번호/1회성 조회 토큰 조합으로 접근 제한

## 긍정 요소 (유지 권장)
- `helmet` 적용으로 기본 HTTP 보안 헤더 활성화
- 전역 `ValidationPipe`(whitelist/forbidNonWhitelisted) 적용
- 결제 준비 단계의 비관적 락(`SELECT FOR UPDATE`)으로 중복 결제 완화
- 승인 후 DB 실패 시 망취소(Net Cancel) 처리 설계
- 전역/엔드포인트별 rate limit 적용

## 우선순위 개선 로드맵
1. `approve` 인증/인가 보강 및 승인 시도 제어
2. `prepare` 주문 소유권 검증 강제(IDOR 차단)
3. 승인 응답 무결성 검증(MOID/TotPrice/payMethod) 추가
4. `status` 조회 접근 제어 강화
5. 웹훅 서명/원본 IP 검증 고도화 및 모니터링 강화

## 결론
- 현재 결제 구조는 실무형 토대가 갖춰져 있으나, **승인/소유권 검증** 보강이 선행되어야 운영 안전성이 확보됩니다.
- 위 1~3번 조치를 우선 반영하면 결제 보안 위험을 크게 낮출 수 있습니다.
