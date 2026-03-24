import { Payment, PaymentStatus } from '../entities/payment.entity';
import { PaymentMethod } from '../enums/payment-method.enum';

export class PaymentResponseDto {
  id: string;
  orderId: string;
  merchantUid: string | null;
  paymentMethod: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  pgTid: string | null;
  pgProvider: string | null;
  pgResultCode: string | null;
  pgResultMessage: string | null;
  approvedAt: string | null;
  cardNumber: string | null;
  cardCompany: string | null;
  bankName: string | null;
  buyerName: string | null;
  buyerEmail: string | null;
  meta: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(payment: Payment) {
    this.id = payment.id;
    this.orderId = payment.orderId;
    this.merchantUid = payment.merchantUid;
    this.paymentMethod = payment.paymentMethod as PaymentMethod;
    this.amount = Number(payment.amount);
    this.status = payment.status;
    this.pgTid = payment.pgTid;
    this.pgProvider = payment.pgProvider;
    this.pgResultCode = payment.pgResultCode;
    this.pgResultMessage = payment.pgResultMessage;
    this.approvedAt = payment.approvedAt;
    this.cardNumber = payment.cardNumber;
    this.cardCompany = payment.cardCompany;
    this.bankName = payment.bankName;
    this.buyerName = payment.buyerName;
    this.buyerEmail = payment.buyerEmail;
    this.meta = payment.meta;
    this.createdAt = payment.createdAt;
    this.updatedAt = payment.updatedAt;
  }
}
