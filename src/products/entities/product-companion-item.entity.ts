import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { ProductCompanionGroup } from './product-companion-group.entity';

@Entity('product_companion_items')
export class ProductCompanionItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'varchar', length: 50 })
  groupId: string;

  @ManyToOne(() => ProductCompanionGroup, (group) => group.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'groupId' })
  group: ProductCompanionGroup;

  @Column({ type: 'varchar', length: 50 })
  companionProductId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'companionProductId' })
  companionProduct: Product;

  @Column({ type: 'int', default: 0 })
  order: number;

  @CreateDateColumn()
  createdAt: Date;
}
