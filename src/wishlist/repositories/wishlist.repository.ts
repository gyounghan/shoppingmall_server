import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WishlistItem } from '../entities/wishlist-item.entity';
import { Product } from '../../products/entities/product.entity';

export interface WishlistOwner {
  userId?: string;
  guestToken?: string;
}

@Injectable()
export class WishlistRepository {
  constructor(
    @InjectRepository(WishlistItem)
    private readonly wishlistItemRepo: Repository<WishlistItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  findProduct(productId: string): Promise<Product | null> {
    return this.productRepo.findOne({ where: { id: productId, isActive: true } });
  }

  findExisting(owner: WishlistOwner, productId: string): Promise<WishlistItem | null> {
    return this.wishlistItemRepo.findOne({
      where: { ...this.ownerWhere(owner), productId },
    });
  }

  findByOwner(owner: WishlistOwner): Promise<WishlistItem[]> {
    return this.wishlistItemRepo.find({
      where: this.ownerWhere(owner),
      relations: ['product'],
      order: { createdAt: 'DESC' },
    });
  }

  findOneById(id: string, owner: WishlistOwner): Promise<WishlistItem | null> {
    return this.wishlistItemRepo.findOne({
      where: { id, ...this.ownerWhere(owner) },
    });
  }

  findOneByIdWithRelations(id: string): Promise<WishlistItem | null> {
    return this.wishlistItemRepo.findOne({
      where: { id },
      relations: ['product'],
    });
  }

  findByGuestToken(guestToken: string): Promise<WishlistItem[]> {
    return this.wishlistItemRepo.find({
      where: { guestToken },
      relations: ['product'],
    });
  }

  create(data: Partial<WishlistItem>): WishlistItem {
    return this.wishlistItemRepo.create(data as WishlistItem);
  }

  save(item: WishlistItem): Promise<WishlistItem> {
    return this.wishlistItemRepo.save(item);
  }

  remove(item: WishlistItem): Promise<WishlistItem> {
    return this.wishlistItemRepo.remove(item);
  }

  deleteByGuestToken(guestToken: string): Promise<void> {
    return this.wishlistItemRepo.delete({ guestToken }).then(() => undefined);
  }

  private ownerWhere(owner: WishlistOwner): Record<string, string> {
    if (owner.userId) {
      return { userId: owner.userId };
    }
    return { guestToken: owner.guestToken! };
  }
}
