# 실무 개발자 가이드 (Mid-level Developer Guide)

> 이 프로젝트에 적용된 실무 패턴들의 **왜(Why)**, **무엇을(What)**, **어떻게(How)** 를 정리한 문서입니다.
> 코드를 읽다가 "왜 이렇게 했지?" 라는 질문이 생기면 이 문서를 먼저 확인하세요.

---

## 목차

1. [계층 아키텍처 (Layered Architecture)](#1-계층-아키텍처)
2. [명명 규칙 (Naming Conventions)](#2-명명-규칙)
3. [에러 처리 (Error Handling)](#3-에러-처리)
4. [트랜잭션 (Transactions)](#4-트랜잭션)
5. [DTO 패턴 (Request/Response DTO)](#5-dto-패턴)
6. [코드 컨벤션 (Code Conventions)](#6-코드-컨벤션)
7. [로깅 (Logging)](#7-로깅)
8. [환경변수 관리 (Config Management)](#8-환경변수-관리)
9. [테스트 (Testing)](#9-테스트)

---

## 1. 계층 아키텍처

### 왜 사용하는가?

**"관심사 분리 (Separation of Concerns)"** 원칙.
각 계층이 하나의 역할만 담당하면, 변경이 필요할 때 해당 계층만 수정하면 됩니다.

> **실무 사례**: DB를 MySQL에서 PostgreSQL로 바꾸더라도 Controller와 Service 코드는 전혀 수정하지 않아도 됩니다. Repository만 바꾸면 됩니다.

### 계층 구조

```
HTTP 요청
    ↓
Controller   ← HTTP 요청/응답 처리, 권한 검사, DTO 변환
    ↓
Service      ← 비즈니스 로직, 검증, 트랜잭션 조율
    ↓
Repository   ← DB 쿼리, 데이터 접근
    ↓
Database
```

### 각 계층이 해야 할 것 / 하지 말아야 할 것

```typescript
// ✅ Controller: HTTP 관심사만
@Get(':id')
@UseGuards(JwtAuthGuard)
async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ProductResponseDto> {
  return this.productsService.findOne(id);
}

// ❌ Controller에 비즈니스 로직 넣기 (나쁜 예)
@Get(':id')
async findOne(@Param('id') id: string) {
  const product = await this.repo.findOne(id);
  if (product.stock < 0) product.stock = 0;   // 로직은 Service에
  return product;
}
```

```typescript
// ✅ Service: 비즈니스 로직에만 집중
async create(dto: CreateProductDto): Promise<ProductResponseDto> {
  const exists = await this.productsRepository.findByName(dto.name);
  if (exists) throw new ConflictException('이미 존재하는 상품명입니다.');

  const product = this.productsRepository.create(dto);
  const saved = await this.productsRepository.save(product);
  return new ProductResponseDto(saved);
}

// ❌ Service에 직접 TypeORM 임포트 (나쁜 예)
import { InjectRepository } from '@nestjs/typeorm';   // Repository에서만 사용
```

```typescript
// ✅ Repository: 순수한 DB 쿼리만
async findByNameAndBrand(name: string, brandId: string): Promise<Product | null> {
  return this.productRepo.findOne({ where: { name, brandId, isActive: true } });
}
```

### 이 프로젝트에서 확인할 파일
- `src/products/products.controller.ts`
- `src/products/products.service.ts`
- `src/products/repositories/products.repository.ts`

---

## 2. 명명 규칙

### 파일명 (File Naming)

```
규칙: <모듈명>.<역할>.ts
예시:
  products.controller.ts    ← Controller
  products.service.ts       ← Service
  products.module.ts        ← Module
  products.service.spec.ts  ← 테스트
  create-product.dto.ts     ← DTO (동사-명사 순)
  product-response.dto.ts   ← 응답 DTO
  product.entity.ts         ← Entity
  products.repository.ts    ← Repository
```

### 클래스명 (Class Naming)

```typescript
// PascalCase, 역할을 접미사로 명시
class ProductsController {}      // 컨트롤러
class ProductsService {}         // 서비스
class ProductsRepository {}      // 리포지토리
class Product {}                 // 엔티티 (복수 X)
class CreateProductDto {}        // 요청 DTO
class ProductResponseDto {}      // 응답 DTO
class JwtAuthGuard {}            // 가드
class JwtStrategy {}             // Strategy
class RolesDecorator {}          // 데코레이터
class HttpExceptionFilter {}     // 필터
class TransformInterceptor {}    // 인터셉터
```

### 메서드명 (Method Naming)

```typescript
// Service 메서드: 동사 + 목적어 (비즈니스 언어)
create(dto)              // 생성
findOne(id)              // 단건 조회
findAll(query)           // 목록 조회
findMine(userId)         // 내 것 조회
update(id, dto)          // 수정
remove(id)               // 삭제
softDelete(id)           // 소프트 삭제

// Repository 메서드: DB 동작 명시
save(entity)
findById(id)
findByEmail(email)
findAllWithPagination(query)
existsByName(name)
countByUserId(userId)
```

### 변수명 (Variable Naming)

```typescript
// 단수 vs 복수 구분
const product = ...;          // 단건
const products = ...;         // 목록
const productMap = new Map(); // Map은 접미사 Map

// boolean 변수: is/has/can 접두사
const isActive = true;
const hasStock = product.stock > 0;
const canPurchase = product.isActive && product.stock > 0;

// DTO 파라미터: 역할을 명확하게
async create(createProductDto: CreateProductDto)   // ✅ dto 접미사
async create(data: CreateProductDto)               // ⚠️ 모호함
async create(dto: CreateProductDto)                // ✅ 축약 허용
```

### 상수명 (Constants)

```typescript
// SCREAMING_SNAKE_CASE
const MAX_RETRY_COUNT = 3;
const DEFAULT_PAGE_SIZE = 20;
const JWT_SECRET_KEY = 'JWT_SECRET';

// 환경변수 키: 별도 파일에서 관리
// src/common/env-variable-keys.ts
export const ENV_KEYS = {
  DB_HOST: 'DB_HOST',
  JWT_SECRET: 'JWT_SECRET',
} as const;
```

---

## 3. 에러 처리

### 왜 Custom Exception이 필요한가?

NestJS 기본 `NotFoundException`, `BadRequestException`은 HTTP 상태코드만 표현합니다.
실무에서는 **에러 코드(Error Code)** 가 필요합니다.

> **실무 사례**: 프론트엔드에서 "상품 없음"과 "권한 없음"을 모두 404로 받으면 사용자에게 다른 메시지를 보여줄 수 없습니다. `errorCode`를 추가하면 구분 가능합니다.

### 구조

```typescript
// ❌ 기본 NestJS 예외만 사용
throw new NotFoundException('상품을 찾을 수 없습니다.');
// 응답: { statusCode: 404, message: "상품을 찾을 수 없습니다." }

// ✅ Custom Exception 사용
throw new ProductNotFoundException(productId);
// 응답: {
//   success: false,
//   statusCode: 404,
//   errorCode: "PRODUCT_NOT_FOUND",
//   message: "상품을 찾을 수 없습니다. (ID: abc123)"
// }
```

### 구현 위치
- `src/common/exceptions/app.exception.ts` — 기본 클래스
- `src/common/exceptions/index.ts` — 도메인별 예외 모음

### 에러 처리 계층 흐름

```
Controller → Service에서 예외 throw
    ↓
HttpExceptionFilter (전역) 에서 catch
    ↓
일관된 JSON 응답 반환
```

```typescript
// Service에서 던지기
async findOne(id: string): Promise<ProductResponseDto> {
  const product = await this.productsRepository.findById(id);
  if (!product) {
    throw new ProductNotFoundException(id);  // Custom Exception
  }
  return new ProductResponseDto(product);
}

// Controller는 try-catch 불필요 (Filter가 전역 처리)
@Get(':id')
async findOne(@Param('id') id: string) {
  return this.productsService.findOne(id);  // 예외는 Filter가 처리
}
```

### 참고 자료
- [NestJS Exception Filters](https://docs.nestjs.com/exception-filters)
- `src/common/filters/http-exception.filter.ts`
- `src/common/exceptions/` (이 프로젝트)

---

## 4. 트랜잭션

### 왜 트랜잭션이 중요한가?

주문 생성 시 3가지 DB 작업이 발생합니다:
1. Order 저장
2. OrderItem 저장
3. Payment 저장

**중간에 실패하면?** → 트랜잭션 없이는 Order는 저장됐는데 Payment는 없는 깨진 데이터가 생깁니다.

> **실무 사례**: 결제는 됐는데 재고가 안 빠지거나, 주문은 있는데 결제 정보가 없는 상황이 발생하면 고객 문의가 폭주합니다. 이를 방지하기 위해 트랜잭션으로 "모두 성공 or 모두 실패(롤백)"을 보장합니다.

### 원칙: 트랜잭션은 Service에서 시작

```
Service (트랜잭션 시작/종료 결정)
    ↓
Repository (EntityManager를 주입받아 쿼리 실행)
```

```typescript
// ✅ 실무 패턴: Service에서 DataSource.transaction() 사용
async create(userId: string, dto: CreateOrderDto): Promise<OrderResponseDto> {
  return this.dataSource.transaction(async (manager) => {
    // 이 블록 안의 모든 DB 작업은 하나의 트랜잭션
    const order = await this.ordersRepository.createOrderTx(manager, orderData);
    const items = await this.ordersRepository.createOrderItemsTx(manager, itemsData);
    const payment = await this.ordersRepository.createPaymentTx(manager, paymentData);

    return new OrderResponseDto(order, items, payment);
    // 성공 → 커밋 / 예외 발생 → 자동 롤백
  });
}
```

### 구현 위치
- `src/orders/orders.service.ts` — `dataSource.transaction()` 사용
- `src/orders/repositories/orders.repository.ts` — `EntityManager` 받는 메서드

### 참고 자료
- [TypeORM Transactions](https://typeorm.io/transactions)
- [NestJS Transactions](https://docs.nestjs.com/techniques/database#transactions)

---

## 5. DTO 패턴

### Request DTO vs Response DTO

두 가지 DTO를 **반드시 분리**해야 합니다.

```typescript
// ❌ 나쁜 예: Entity를 그대로 반환
return product;  // password, 민감 정보 노출 위험

// ✅ 좋은 예: 응답 전용 DTO로 변환
return new ProductResponseDto(product);
```

### 왜 Response DTO를 쓰는가?

1. **보안**: Entity에는 있지만 API 응답에는 없어야 하는 필드 제거
   - 예) `User.password`, `User.refreshToken`
2. **유연성**: DB 구조가 바뀌어도 API 응답 형태를 유지 가능
3. **명시성**: API가 무엇을 반환하는지 코드로 문서화

### Response DTO 패턴

```typescript
// class-transformer 패턴
export class ProductResponseDto {
  id: string;
  name: string;
  price: number;
  brandName: string;  // brand.name을 평탄화

  constructor(product: Product) {
    this.id = product.id;
    this.name = product.name;
    this.price = Number(product.price);
    this.brandName = product.brand?.name ?? '';
  }
}

// 사용
const product = await this.productsRepository.findById(id);
return new ProductResponseDto(product);  // 변환 명시적
```

### DTO 검증 어노테이션 가이드

```typescript
export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;                   // 필수

  @IsNumber()
  @Min(0)
  price: number;                  // 필수, 0 이상

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discountRate?: number;          // 선택, 0~100

  @IsOptional()
  @IsEnum(ProductTag)
  tag?: ProductTag;               // 선택, Enum 값만

  @IsOptional()
  @IsUrl()
  imageUrl?: string;              // 선택, URL 형식

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true }) // 배열 내 중첩 객체 검증
  @Type(() => OptionDto)
  options: OptionDto[];           // 중첩 DTO
}
```

### 참고 자료
- [class-validator 데코레이터 목록](https://github.com/typestack/class-validator#validation-decorators)
- [NestJS Validation](https://docs.nestjs.com/techniques/validation)

---

## 6. 코드 컨벤션

### 불변성 (Immutability)

```typescript
// ❌ 기존 객체 수정 (나쁜 예)
const updateData = product;
updateData.name = dto.name;    // 원본이 변경됨

// ✅ 새 객체 생성 (좋은 예)
const updatedProduct = {
  ...product,
  name: dto.name,
  updatedAt: new Date(),
};
```

### 부분 업데이트 (Partial Update)

```typescript
// ❌ Object.assign 사용 (원본 변경)
Object.assign(product, updateDto);
await this.repo.save(product);

// ✅ 명시적 spread (의도가 명확)
const updated = await this.productsRepository.save({
  ...product,
  ...(dto.name && { name: dto.name }),
  ...(dto.price !== undefined && { price: dto.price }),
});
```

### 비동기 처리 (Async/Await)

```typescript
// ✅ 독립적인 쿼리는 병렬 실행 (성능 개선)
const [items, payment] = await Promise.all([
  this.ordersRepository.findItemsByOrderId(orderId),
  this.ordersRepository.findPaymentByOrderId(orderId),
]);

// ❌ 순차 실행 (불필요하게 느림)
const items = await this.ordersRepository.findItemsByOrderId(orderId);
const payment = await this.ordersRepository.findPaymentByOrderId(orderId);
```

### Early Return 패턴

```typescript
// ❌ 깊은 중첩 (나쁜 예)
async findOne(id: string) {
  const product = await this.repo.findById(id);
  if (product) {
    if (product.isActive) {
      return new ProductResponseDto(product);
    } else {
      throw new BadRequestException('비활성 상품');
    }
  } else {
    throw new NotFoundException('상품 없음');
  }
}

// ✅ Early Return (좋은 예)
async findOne(id: string) {
  const product = await this.repo.findById(id);
  if (!product) throw new NotFoundException('상품 없음');
  if (!product.isActive) throw new BadRequestException('비활성 상품');

  return new ProductResponseDto(product);
}
```

### 파일 크기 기준

```
< 200줄  : 이상적
200~400줄: 양호
400~800줄: 분리 고려
> 800줄  : 반드시 분리
```

---

## 7. 로깅

### 왜 구조화된 로깅이 필요한가?

운영 중 버그가 생겼을 때:
- 로깅 없음 → "뭔가 잘못됐는데 왜인지 모름"
- `console.log` → 로컬에서만 보임, 레벨 구분 없음
- Winston 구조화 로그 → 레벨별 필터링, 파일/클라우드 전송 가능

### 로그 레벨 기준

```
error   ← 즉시 확인 필요 (5xx 에러, DB 연결 실패)
warn    ← 주의 필요 (4xx 에러, 비정상 요청)
log     ← 중요 이벤트 (사용자 로그인, 주문 생성)
debug   ← 개발 중 디버깅 (쿼리, 중간값)
verbose ← 상세 추적 (개발 환경에서만)
```

### 사용 방법

```typescript
import { Logger } from '@nestjs/common';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  async create(userId: string, dto: CreateOrderDto) {
    this.logger.log(`주문 생성 시작 - userId: ${userId}, items: ${dto.items.length}`);

    try {
      const result = await this.createOrderTx(userId, dto);
      this.logger.log(`주문 생성 완료 - orderId: ${result.id}`);
      return result;
    } catch (error) {
      this.logger.error(`주문 생성 실패 - userId: ${userId}`, error.stack);
      throw error;
    }
  }
}
```

### 로그에 포함할 것

```typescript
// ✅ 좋은 로그: 맥락(context) 포함
this.logger.log(`주문 생성 완료 - orderId: ${order.id}, userId: ${userId}, amount: ${order.totalAmount}`);

// ❌ 나쁜 로그: 맥락 없음
this.logger.log('주문 생성됨');
```

### 참고 자료
- `src/common/logger/winston.config.ts`
- [NestJS Logging](https://docs.nestjs.com/techniques/logger)

---

## 8. 환경변수 관리

### 왜 상수 파일로 관리하는가?

```typescript
// ❌ 마법의 문자열 (Magic String) - 나쁜 예
const secret = this.configService.get('JWT_SECRET');
// 오타 발생 시 런타임에 undefined, 어디서 사용하는지 찾기 힘듦

// ✅ 상수로 관리 - 좋은 예
import { ENV_KEYS } from '../common/env-variable-keys';
const secret = this.configService.get(ENV_KEYS.JWT_SECRET);
// 자동완성 지원, 타입 안전, 한 곳에서 관리
```

### 검증 (Validation)

```typescript
// app.module.ts - Joi로 환경변수 유무와 타입 검증
ConfigModule.forRoot({
  validationSchema: Joi.object({
    DB_HOST: Joi.string().required(),
    DB_PORT: Joi.number().default(3306),
    JWT_SECRET: Joi.string().min(32).required(),
    NODE_ENV: Joi.string().valid('development', 'production', 'test').required(),
  }),
}),
// 검증 실패 시 앱 시작 거부 → 설정 오류를 배포 전에 발견
```

### 환경별 설정 파일

```
.env              ← 로컬 개발용 (gitignore에 추가)
.env.example      ← 필요한 변수 목록 (git에 커밋)
.env.test         ← 테스트용
.env.production   ← 운영용 (서버에만 존재)
```

### 참고 자료
- `src/common/env-variable-keys.ts`
- `src/app.module.ts`
- [NestJS Configuration](https://docs.nestjs.com/techniques/configuration)

---

## 9. 테스트

### 테스트 피라미드

```
     /\
    /E2E\      ← 적게 (느리고 비싸지만 현실적)
   /------\
  /Integration\ ← 중간 (API 엔드포인트 테스트)
 /------------\
/   Unit Tests  \ ← 많이 (빠르고 격리된 단위 테스트)
```

### Unit Test 패턴 (Mock 사용)

```typescript
// products.service.spec.ts
describe('ProductsService', () => {
  let service: ProductsService;

  // 1. Mock Repository 정의
  const mockProductsRepository = {
    findById: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  // 2. 테스트 모듈 설정
  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: ProductsRepository, useValue: mockProductsRepository },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    jest.clearAllMocks();  // 각 테스트 전 초기화
  });

  // 3. 성공 케이스
  describe('findOne', () => {
    it('상품이 존재하면 ProductResponseDto를 반환한다', async () => {
      const mockProduct = { id: 'uuid', name: '낚시대', price: 50000 };
      mockProductsRepository.findById.mockResolvedValue(mockProduct);

      const result = await service.findOne('uuid');

      expect(result).toBeInstanceOf(ProductResponseDto);
      expect(result.name).toBe('낚시대');
    });

    // 4. 실패 케이스 (필수!)
    it('상품이 없으면 NotFoundException을 던진다', async () => {
      mockProductsRepository.findById.mockResolvedValue(null);

      await expect(service.findOne('없는-id')).rejects.toThrow(NotFoundException);
    });
  });
});
```

### 테스트 작성 원칙

```
테스트 이름: "상태 + 행동 + 결과" 형식
  ✅ "상품이 존재하면 ProductResponseDto를 반환한다"
  ✅ "재고가 0이면 BadRequestException을 던진다"
  ❌ "test findOne"
  ❌ "should work"

커버리지 목표:
  - Service: 80% 이상
  - Repository: 핵심 쿼리 테스트
  - Controller: E2E 또는 통합 테스트
```

### 참고 자료
- `src/products/products.service.spec.ts`
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Jest 공식 문서](https://jestjs.io/docs/getting-started)

---

## 부록: 미들 개발자가 알아야 할 추가 주제

### 알아두면 좋은 NestJS 기능

| 기능 | 설명 | 학습 링크 |
|------|------|---------|
| Guards | 인증/인가 (`JwtAuthGuard`, `RolesGuard`) | [NestJS Guards](https://docs.nestjs.com/guards) |
| Interceptors | 요청/응답 변환 (`TransformInterceptor`) | [NestJS Interceptors](https://docs.nestjs.com/interceptors) |
| Filters | 예외 처리 (`HttpExceptionFilter`) | [NestJS Filters](https://docs.nestjs.com/exception-filters) |
| Pipes | 입력 변환/검증 (`ParseUUIDPipe`, `ValidationPipe`) | [NestJS Pipes](https://docs.nestjs.com/pipes) |
| Decorators | 커스텀 데코레이터 (`@Roles`, `@CurrentUser`) | [NestJS Custom Decorators](https://docs.nestjs.com/custom-decorators) |

### 프로덕션 준비를 위한 체크리스트

- [ ] 트랜잭션 처리 (다중 DB 작업)
- [ ] TypeORM Migration (synchronize: false)
- [ ] Redis 캐싱 (조회 성능)
- [ ] Bull Queue (비동기 작업: 이메일, 알림)
- [ ] Health Check 엔드포인트 (`/health`)
- [ ] API Rate Limiting (ThrottlerModule)
- [ ] Swagger 문서 완성
- [ ] 환경변수 검증 (Joi)
- [ ] 로그 레벨 환경별 설정

### 추천 학습 순서

1. **NestJS 공식 문서** - https://docs.nestjs.com (전체 읽기 권장)
2. **TypeORM 문서** - https://typeorm.io
3. **이 프로젝트 코드** - `src/common/`, `src/auth/`, `src/products/` 순서로
4. **실무 NestJS 레포** - GitHub에서 `nestjs boilerplate` 검색

---

> 이 문서는 프로젝트가 발전함에 따라 지속적으로 업데이트됩니다.
> 새로운 패턴을 적용할 때마다 여기에 기록해두세요.
