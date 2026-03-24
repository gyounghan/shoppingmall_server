import { PaymentStatus } from '../entities/payment.entity';

export class PaymentStatusResponseDto {
  id: string;
  status: PaymentStatus;
  pgResultCode: string | null;

  constructor(payment: { id: string; status: PaymentStatus; pgResultCode: string | null }) {
    this.id = payment.id;
    this.status = payment.status;
    this.pgResultCode = payment.pgResultCode;
  }
}
