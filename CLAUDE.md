# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run start:dev        # Start with hot reload
npm run build            # Compile TypeScript to dist/

# Testing
npm run test             # Unit tests (Jest)
npm run test:cov         # Unit tests with coverage
npm run test:e2e         # E2E tests (requires running DB)
npm test -- --testPathPattern=products  # Run a single test file

# Code quality
npm run lint             # ESLint with auto-fix
npm run format           # Prettier formatting

# Database
npm run seed             # Seed DB with brands, categories, products, simulator sets
```

## Architecture

This is a **NestJS + TypeORM + MySQL** backend for a marine/fishing supplies e-commerce platform.

### Module Structure

Each feature module follows the same NestJS pattern: `controller → service → repository (TypeORM entity)`. Every module lives under `src/<module>/` with:
- `<module>.controller.ts` — HTTP routes
- `<module>.service.ts` — Business logic
- `<module>.module.ts` — DI wiring
- `dto/` — Validation DTOs (class-validator)
- `entities/` — TypeORM entity definitions

Feature modules: `auth`, `products`, `brands`, `categories`, `cart`, `wishlist`, `orders`, `simulator`, `consulting`, `usability-service`, `payments`.

### Authentication Flow

JWT-based auth in `src/auth/`. Two-token system:
- Access token (15m default) — validated via `JwtAuthGuard` + `JwtStrategy`
- Refresh token (7d default) — stored in `refresh_tokens` table
- Both expiry durations configured via `JWT_ACCESS_EXPIRES` / `JWT_REFRESH_EXPIRES` env vars

Protect endpoints by adding `@UseGuards(JwtAuthGuard)` to controllers.

### Key Entity Relationships

- **Product** has many `ProductImage`, `ProductOption`, `ProductCompatibility`, `ProductRecommendation`
- **Product** belongs to `Brand` and `Category`
- **User** has many `CartItem`, `WishlistItem`, `Order`, `RefreshToken`
- **Order** has many `OrderItem` → each linked to a `Product` + optional `ProductOption`
- **SimulatorSet** has many `SimulatorSetItem` → each linked to a `Product`

### Database Configuration

TypeORM with `synchronize: true` in development (auto-creates/alters tables). Configured via env vars: `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`.

**Important:** When moving to production, set `synchronize: false` and use proper migrations.

### Environment Variables

Required in `.env`:
```
DB_TYPE / DB_HOST / DB_PORT / DB_USERNAME / DB_PASSWORD / DB_DATABASE
PORT=3500
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
JWT_SECRET
```

### Static Assets

Product images are served from `/public/` directory at `http://localhost:3500/public/<path>`. `app.useStaticAssets('public')` is set in `main.ts`.

### TypeScript Notes

`tsconfig.json` has `strictNullChecks: false` and `noImplicitAny: false` — the codebase intentionally uses relaxed TypeScript checks. Don't tighten these without coordinating with the team.

한국어로 응답하세요
유닛 테스트 가능하도록 해주세요
테스트 코드도 개발해주세요
현업, 실무에서 사용하는 구조로 추천해주세요

## 브랜치 규칙

작업 요청을 받으면 반드시 아래 순서로 브랜치를 확인하고 판단하라:

1. `git branch --show-current` 로 현재 브랜치 확인
2. 작업 성격과 브랜치가 맞지 않으면 올바른 브랜치를 **제안**하고 수락 시 이동

### 판단 기준

| 작업 성격 | 올바른 브랜치 | 잘못된 브랜치 예시 |
|-----------|--------------|-------------------|
| 신규 기능 개발 | `feature/기능명` | main, develop |
| 일반 버그 수정 | `fix/버그명` | main |
| 운영 긴급 수정 | `hotfix/이슈명` | develop, feature/* |
| 개발 통합/검토 | `develop` | main |

### 브랜치 제안 예시

- main에서 기능 개발 요청 → `feature/결제-모듈` 브랜치 생성 제안
- develop에서 hotfix 요청 → `hotfix/주문-오류` 브랜치 전환 제안
- 이미 올바른 브랜치면 → 바로 작업 진행 (별도 언급 불필요)
