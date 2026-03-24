import { Order, OrderStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Payment, PaymentStatus } from '../../payments/entities/payment.entity';

export class OrderResponseDto {
  id: string;
  orderNumber: string;
  userId?: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  recipientName?: string;
  recipientPhone?: string;
  postalCode?: string;
  address?: string;
  addressDetail?: string;
  totalAmount: number;
  status: OrderStatus;
  note: string | null;
  items: {
    id: string;
    productId: string;
    optionId: string | null;
    quantity: number;
    unitPrice: number;
  }[];
  payment: {
    id: string;
    paymentMethod: string;
    amount: number;
    status: PaymentStatus;
  } | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(order: Order, items: OrderItem[], payment?: Payment | null) {
    this.id = order.id;
    this.orderNumber = order.orderNumber;
    this.userId = order.userId ?? undefined;
    this.guestName = order.guestName ?? undefined;
    this.guestEmail = order.guestEmail ?? undefined;
    this.guestPhone = order.guestPhone ?? undefined;
    this.recipientName = order.recipientName ?? undefined;
    this.recipientPhone = order.recipientPhone ?? undefined;
    this.postalCode = order.postalCode ?? undefined;
    this.address = order.address ?? undefined;
    this.addressDetail = order.addressDetail ?? undefined;
    this.totalAmount = Number(order.totalAmount);
    this.status = order.status;
    this.note = order.note;
    this.items = items.map((item) => ({
      id: item.id,
      productId: item.productId,
      optionId: item.optionId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
    }));
    this.payment = payment
      ? {
          id: payment.id,
          paymentMethod: payment.paymentMethod,
          amount: Number(payment.amount),
          status: payment.status,
        }
      : null;
    this.createdAt = order.createdAt;
    this.updatedAt = order.updatedAt;
  }
}
