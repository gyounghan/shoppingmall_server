import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from '../../orders/entities/order.entity';
import { PaymentMethod } from '../enums/payment-method.enum';

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  EXPIRED = 'EXPIRED',
  NET_CANCELLED = 'NET_CANCELLED',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'varchar', length: 50 })
  orderId: string;

  @ManyToOne(() => Order, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 40, nullable: true })
  merchantUid: string | null;

  @Column({ type: 'enum', enum: PaymentMethod })
  paymentMethod: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  // PG사 관련 필드
  @Column({ type: 'varchar', length: 64, nullable: true })
  pgTid: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  pgProvider: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  pgResultCode: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  pgResultMessage: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  approvedAt: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  cardNumber: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  cardCompany: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  bankName: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  buyerName: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  buyerEmail: string | null;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, nullable: true })
  approveToken: string | null;

  @Column({ type: 'json', nullable: true })
  meta: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
