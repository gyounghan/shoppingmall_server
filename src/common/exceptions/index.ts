import { HttpStatus } from '@nestjs/common';
import { AppException } from './app.exception';

// ─────────────────────────────────────────────────────────────
// 상품 (Product)
// ─────────────────────────────────────────────────────────────

export class ProductNotFoundException extends AppException {
  constructor(id: string) {
    super('PRODUCT_NOT_FOUND', `상품을 찾을 수 없습니다. (ID: ${id})`, HttpStatus.NOT_FOUND);
  }
}

export class ProductInactiveException extends AppException {
  constructor(id: string) {
    super('PRODUCT_INACTIVE', `비활성 상품입니다. (ID: ${id})`, HttpStatus.BAD_REQUEST);
  }
}

export class ProductOutOfStockException extends AppException {
  constructor(name: string) {
    super('PRODUCT_OUT_OF_STOCK', `재고가 부족합니다. (상품: ${name})`, HttpStatus.CONFLICT);
  }
}

// ─────────────────────────────────────────────────────────────
// 주문 (Order)
// ─────────────────────────────────────────────────────────────

export class OrderNotFoundException extends AppException {
  constructor(id: string) {
    super('ORDER_NOT_FOUND', `주문을 찾을 수 없습니다. (ID: ${id})`, HttpStatus.NOT_FOUND);
  }
}

export class OrderPaymentNotFoundException extends AppException {
  constructor(orderId: string) {
    super(
      'ORDER_PAYMENT_NOT_FOUND',
      `결제 정보를 찾을 수 없습니다. (orderId: ${orderId})`,
      HttpStatus.NOT_FOUND,
    );
  }
}

// ─────────────────────────────────────────────────────────────
// 인증 (Auth)
// ─────────────────────────────────────────────────────────────

export class InvalidCredentialsException extends AppException {
  constructor() {
    super(
      'INVALID_CREDENTIALS',
      '이메일 또는 비밀번호가 올바르지 않습니다.',
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class TokenExpiredException extends AppException {
  constructor() {
    super('TOKEN_EXPIRED', '토큰이 만료되었습니다.', HttpStatus.UNAUTHORIZED);
  }
}

export class UserNotFoundException extends AppException {
  constructor(id: string) {
    super('USER_NOT_FOUND', `사용자를 찾을 수 없습니다. (ID: ${id})`, HttpStatus.NOT_FOUND);
  }
}

export class EmailAlreadyExistsException extends AppException {
  constructor(email: string) {
    super('EMAIL_ALREADY_EXISTS', `이미 사용 중인 이메일입니다. (${email})`, HttpStatus.CONFLICT);
  }
}

export class OrderAlreadyPaidException extends AppException {
  constructor(orderId: string) {
    super('ORDER_ALREADY_PAID', `이미 결제 완료된 주문입니다. (ID: ${orderId})`, HttpStatus.CONFLICT);
  }
}

// ─────────────────────────────────────────────────────────────
// 결제 (Payment)
// ─────────────────────────────────────────────────────────────

export class PaymentNotFoundException extends AppException {
  constructor(id: string) {
    super('PAYMENT_NOT_FOUND', `결제를 찾을 수 없습니다. (ID: ${id})`, HttpStatus.NOT_FOUND);
  }
}

export class PaymentAlreadyCompletedException extends AppException {
  constructor(id: string) {
    super(
      'PAYMENT_ALREADY_COMPLETED',
      `이미 완료된 결제입니다. (ID: ${id})`,
      HttpStatus.CONFLICT,
    );
  }
}

export class PaymentAmountMismatchException extends AppException {
  constructor(expected: number, actual: number) {
    super(
      'PAYMENT_AMOUNT_MISMATCH',
      `결제 금액(${actual})이 주문 금액(${expected})과 일치하지 않습니다.`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class PaymentApprovalFailedException extends AppException {
  constructor(code: string, message: string) {
    super(
      'PAYMENT_APPROVAL_FAILED',
      `결제 승인 실패 [${code}]: ${message}`,
      HttpStatus.BAD_GATEWAY,
    );
  }
}

export class PaymentRefundFailedException extends AppException {
  constructor(code: string, message: string) {
    super(
      'PAYMENT_REFUND_FAILED',
      `결제 환불 실패 [${code}]: ${message}`,
      HttpStatus.BAD_GATEWAY,
    );
  }
}

// ─────────────────────────────────────────────────────────────
// 장바구니 (Cart)
// ─────────────────────────────────────────────────────────────

export class CartItemNotFoundException extends AppException {
  constructor(id: string) {
    super(
      'CART_ITEM_NOT_FOUND',
      `장바구니 항목을 찾을 수 없습니다. (ID: ${id})`,
      HttpStatus.NOT_FOUND,
    );
  }
}

// ─────────────────────────────────────────────────────────────
// 공통 (Common)
// ─────────────────────────────────────────────────────────────

export class ForbiddenResourceException extends AppException {
  constructor() {
    super('FORBIDDEN_RESOURCE', '접근 권한이 없습니다.', HttpStatus.FORBIDDEN);
  }
}

export { AppException };
