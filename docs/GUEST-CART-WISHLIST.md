# 비회원 장바구니/찜 구현 가이드

## 개요

쿠팡, 네이버쇼핑 등 주요 쇼핑몰처럼 **비회원도 장바구니와 찜 기능을 사용**할 수 있도록 구현한다.
로그인 시 비회원 데이터를 회원 계정으로 자동 병합(merge)한다.

---

## 식별 방식: Device Token (Guest Token)

### 원리
- 비회원은 프론트엔드에서 **UUID v4**를 생성하여 `localStorage`에 저장
- 모든 API 요청 시 `X-Guest-Token` 헤더로 전송
- 서버는 회원(JWT) 또는 비회원(guestToken)을 구분하여 데이터 처리

### 흐름

```
[비회원]
  브라우저 → localStorage에 UUID 생성/저장
  API 호출 → X-Guest-Token: "550e8400-e29b-41d4-a716-446655440000"
  서버 → guestToken으로 cart_items/wishlist_items 조회/저장

[회원]
  API 호출 → Authorization: Bearer <JWT>
  서버 → userId로 cart_items/wishlist_items 조회/저장

[로그인 시 병합]
  POST /cart/merge      { guestToken: "..." }
  POST /wishlist/merge  { guestToken: "..." }
  → guestToken 데이터를 userId로 이관 후 guestToken 데이터 삭제
```

---

## DB 스키마 변경

### cart_items 테이블

| 컬럼 | 변경 |
|------|------|
| `userId` | nullable로 변경 (비회원은 NULL) |
| `guestToken` | 추가 (VARCHAR 50, nullable, indexed) |

### wishlist_items 테이블

| 컬럼 | 변경 |
|------|------|
| `userId` | nullable로 변경 (비회원은 NULL) |
| `guestToken` | 추가 (VARCHAR 50, nullable, indexed) |
| UNIQUE 제약조건 | `(userId, productId)` + `(guestToken, productId)` 커스텀 체크로 변경 |

---

## API 변경 사항

### 인증 방식 변경

기존: 모든 장바구니/찜 API에 `@UseGuards(JwtAuthGuard)` 필수
변경: `OptionalJwtAuthGuard` 사용 — JWT가 있으면 회원, 없으면 비회원(guestToken)

### 요청 헤더

| 상황 | 헤더 |
|------|------|
| 회원 | `Authorization: Bearer <token>` |
| 비회원 | `X-Guest-Token: <uuid>` |
| 회원 + 비회원 토큰 | JWT 우선, guestToken 무시 |

### 새로운 엔드포인트

| 메서드 | 경로 | 인증 | 설명 |
|--------|------|------|------|
| POST | `/cart/merge` | JWT 필수 | 비회원 장바구니 → 회원 장바구니 병합 |
| POST | `/wishlist/merge` | JWT 필수 | 비회원 찜 → 회원 찜 병합 |

---

## 병합(Merge) 전략

1. 비회원 데이터 조회 (guestToken 기반)
2. 각 항목에 대해:
   - 회원 장바구니에 **같은 상품+옵션** 존재 → 수량 합산 (장바구니) / 무시 (찜)
   - 존재하지 않음 → userId로 이관
3. 비회원 데이터 삭제 (guestToken 기반)
4. 병합 결과 반환

---

## 프론트엔드 가이드

### Guest Token 관리

```typescript
// 프론트엔드 예시
const GUEST_TOKEN_KEY = 'guest_token';

function getGuestToken(): string {
  let token = localStorage.getItem(GUEST_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(GUEST_TOKEN_KEY, token);
  }
  return token;
}

// API 호출 시
const headers: Record<string, string> = {};
if (accessToken) {
  headers['Authorization'] = `Bearer ${accessToken}`;
} else {
  headers['X-Guest-Token'] = getGuestToken();
}
```

### 로그인 후 병합

```typescript
async function onLoginSuccess(accessToken: string) {
  const guestToken = localStorage.getItem(GUEST_TOKEN_KEY);
  if (guestToken) {
    await Promise.all([
      fetch('/cart/merge', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ guestToken }),
      }),
      fetch('/wishlist/merge', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ guestToken }),
      }),
    ]);
    localStorage.removeItem(GUEST_TOKEN_KEY);
  }
}
```

---

## 데이터 정리

비회원 데이터는 영구 보관하지 않는다. 운영 시 다음 정책을 권장:
- **30일 이상** 된 비회원 장바구니/찜 데이터 → 일괄 삭제 (CRON)
- 병합 완료된 guestToken 데이터 → 즉시 삭제 (merge API에서 처리)
