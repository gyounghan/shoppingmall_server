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
import { User } from '../../auth/entities/user.entity';

export enum SimulatorType {
  FISHING_VESSEL = 'fishing_vessel',
  LEISURE = 'leisure',
}

export enum SimulatorPresetKey {
  PREMIUM = 'premium',
  VALUE = 'value',
  BUDGET = 'budget',
}

@Entity('simulator_sets')
export class SimulatorSet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'varchar', length: 50, nullable: true })
  userId?: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @Index()
  @Column({
    type: 'enum',
    enum: SimulatorType,
    nullable: true,
  })
  type?: SimulatorType;

  @Column({
    type: 'enum',
    enum: SimulatorPresetKey,
    nullable: true,
  })
  presetKey?: SimulatorPresetKey;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
