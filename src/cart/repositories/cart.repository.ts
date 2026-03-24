import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from '../entities/cart-item.entity';
import { Product } from '../../products/entities/product.entity';
import { ProductOption } from '../../products/entities/product-option.entity';

export interface CartOwner {
  userId?: string;
  guestToken?: string;
}

@Injectable()
export class CartRepository {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductOption)
    private readonly optionRepo: Repository<ProductOption>,
  ) {}

  findProduct(productId: string): Promise<Product | null> {
    return this.productRepo.findOne({ where: { id: productId, isActive: true } });
  }

  findOption(optionId: string, productId: string): Promise<ProductOption | null> {
    return this.optionRepo.findOne({
      where: { id: optionId, productId, isActive: true },
    });
  }

  findExisting(
    owner: CartOwner,
    productId: string,
    optionId: string | null,
  ): Promise<CartItem | null> {
    const where = {
      ...this.ownerWhere(owner),
      productId,
      optionId: optionId ?? undefined,
    };
    return this.cartItemRepo.findOne({
      where,
      relations: ['product', 'option'],
    });
  }

  findByOwner(owner: CartOwner): Promise<CartItem[]> {
    return this.cartItemRepo.find({
      where: this.ownerWhere(owner),
      relations: ['product', 'option'],
      order: { createdAt: 'DESC' },
    });
  }

  findOneById(id: string, owner: CartOwner): Promise<CartItem | null> {
    return this.cartItemRepo.findOne({
      where: { id, ...this.ownerWhere(owner) },
      relations: ['product', 'option'],
    });
  }

  findOneByIdForDelete(id: string, owner: CartOwner): Promise<CartItem | null> {
    return this.cartItemRepo.findOne({ where: { id, ...this.ownerWhere(owner) } });
  }

  findOneByIdWithRelations(id: string): Promise<CartItem | null> {
    return this.cartItemRepo.findOne({
      where: { id },
      relations: ['product', 'option'],
    });
  }

  findByGuestToken(guestToken: string): Promise<CartItem[]> {
    return this.cartItemRepo.find({
      where: { guestToken },
      relations: ['product', 'option'],
    });
  }

  create(data: Partial<CartItem>): CartItem {
    return this.cartItemRepo.create(data as CartItem);
  }

  save(item: CartItem): Promise<CartItem> {
    return this.cartItemRepo.save(item);
  }

  remove(item: CartItem): Promise<CartItem> {
    return this.cartItemRepo.remove(item);
  }

  deleteByOwner(owner: CartOwner): Promise<void> {
    return this.cartItemRepo.delete(this.ownerWhere(owner)).then(() => undefined);
  }

  deleteByGuestToken(guestToken: string): Promise<void> {
    return this.cartItemRepo.delete({ guestToken }).then(() => undefined);
  }

  private ownerWhere(owner: CartOwner): Record<string, string> {
    if (owner.userId) {
      return { userId: owner.userId };
    }
    return { guestToken: owner.guestToken! };
  }
}
