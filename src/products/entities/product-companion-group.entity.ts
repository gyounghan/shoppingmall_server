import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { ProductCompanionItem } from './product-companion-item.entity';

@Entity('product_companion_groups')
export class ProductCompanionGroup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'varchar', length: 50 })
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  /** 표시 레이블 (예: "이미지송수파기", "헤딩센서") */
  @Column({ type: 'varchar', length: 100 })
  label: string;

  /** true = 필수 선택, false = 선택 */
  @Column({ type: 'boolean', default: false })
  isRequired: boolean;

  @Column({ type: 'int', default: 0 })
  order: number;

  @OneToMany(() => ProductCompanionItem, (item) => item.group, { cascade: true })
  items: ProductCompanionItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
