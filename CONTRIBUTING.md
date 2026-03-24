# 기여 가이드 (Contributing Guide)

명장쇼핑몰 프로젝트의 브랜치 전략 및 커밋 메시지 규칙입니다.

---

## 브랜치 전략

### 브랜치 구조

```
main        ← 항상 배포 가능한 상태 (production)
develop     ← 개발 통합 브랜치
├── feature/xxx    ← 신규 기능 개발
├── fix/xxx        ← 일반 버그 수정
└── hotfix/xxx     ← 긴급 운영 버그 수정
```

### 브랜치 규칙

| 브랜치 | 용도 | 베이스 | 머지 대상 |
|--------|------|--------|-----------|
| `main` | 운영 배포본 | - | - |
| `develop` | 개발 통합 | `main` | `main` |
| `feature/{작업명}` | 신규 기능 | `develop` | `develop` |
| `fix/{작업명}` | 버그 수정 | `develop` | `develop` |
| `hotfix/{작업명}` | 긴급 수정 | `main` | `main` + `develop` |

### 브랜치 네이밍

```bash
feature/payments-module       # 결제 모듈 추가
feature/product-search        # 상품 검색 기능
fix/cart-quantity-bug         # 장바구니 수량 버그
fix/order-status-update       # 주문 상태 업데이트 오류
hotfix/order-500-error        # 주문 생성 500 에러 긴급 수정
```

### 브랜치 흐름

```bash
# 기능 개발
git checkout develop
git checkout -b feature/payments-module
# ... 개발 완료 후
git checkout develop
git merge feature/payments-module
git branch -d feature/payments-module

# 긴급 버그 수정 (운영 중 발생)
git checkout main
git checkout -b hotfix/order-500-error
# ... 수정 완료 후
git checkout main && git merge hotfix/order-500-error
git checkout develop && git merge hotfix/order-500-error  # develop에도 반영
git branch -d hotfix/order-500-error
```

---

## 커밋 메시지 규칙

### 형식

```
<type>: <subject>

[optional body]

[optional footer]
```

### Type 종류

| Type | 설명 | 예시 |
|------|------|------|
| `feat` | 새로운 기능 추가 | `feat: 결제 모듈 추가` |
| `fix` | 버그 수정 | `fix: 장바구니 수량 계산 오류 수정` |
| `hotfix` | 운영 긴급 버그 수정 | `hotfix: 주문 생성 500 에러 수정` |
| `refactor` | 코드 리팩토링 (기능 변경 없음) | `refactor: 상품 서비스 로직 분리` |
| `style` | 코드 포맷, 세미콜론 등 (기능 변경 없음) | `style: 코드 포맷 정리` |
| `test` | 테스트 코드 추가/수정 | `test: 상품 서비스 단위 테스트 추가` |
| `docs` | 문서 추가/수정 | `docs: API 문서 업데이트` |
| `chore` | 빌드, 패키지 등 기타 변경 | `chore: 패키지 버전 업데이트` |
| `perf` | 성능 개선 | `perf: 상품 목록 쿼리 최적화` |
| `ci` | CI/CD 설정 변경 | `ci: GitHub Actions 워크플로우 추가` |

### Subject 규칙

- 50자 이내
- 마침표 없음
- 명령형으로 작성 (과거형 ❌)
- 한국어 사용

```bash
# ✅ Good
feat: 위시리스트 기능 추가
fix: 토큰 만료 시 자동 갱신 처리
refactor: OrderService 메서드 분리

# ❌ Bad
feat: 위시리스트 기능을 추가했습니다.   # 과거형, 마침표
fix: bug                               # 너무 모호
FEAT: 기능추가                         # 대문자 타입
```

### Body (선택)

- 72자 이내로 줄 바꿈
- **무엇을** 했는지보다 **왜** 했는지 설명
- Subject와 한 줄 공백으로 구분

```bash
feat: 리프레시 토큰 자동 갱신 추가

액세스 토큰 만료 시 자동으로 리프레시 토큰을 사용해
새 액세스 토큰을 발급받도록 처리.
UX 개선 목적으로 로그인 유지 시간을 늘림.
```

### Footer (선택)

이슈 트래커 연동 시 사용

```bash
fix: 주문 상태 업데이트 오류 수정

Closes #42
Related #38
```

---

## 실제 예시 (명장쇼핑몰 기준)

```bash
feat: 낚시 장비 시뮬레이터 세트 구성 기능 추가
feat: 브랜드별 상품 필터링 추가
feat: 결제 모듈 카카오페이 연동

fix: 상품 옵션 선택 시 가격 미반영 오류 수정
fix: 위시리스트 중복 추가 허용 오류 수정
fix: JWT 액세스 토큰 만료 후 갱신 실패 수정

hotfix: 주문 생성 API 500 에러 긴급 수정
hotfix: 결제 완료 후 재고 미차감 긴급 수정

refactor: ProductsService 카테고리 조회 로직 분리
refactor: OrderRepository 쿼리 빌더 방식으로 변경

test: ProductsService 단위 테스트 추가
test: 주문 생성 E2E 테스트 추가

docs: 결제 API 엔드포인트 문서 추가
chore: TypeORM 0.3.x 버전 업데이트
perf: 상품 목록 N+1 쿼리 문제 해결
```
