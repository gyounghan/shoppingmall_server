import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { WishlistItemResponseDto } from './dto/wishlist-item-response.dto';
import { WishlistRepository, WishlistOwner } from './repositories/wishlist.repository';

@Injectable()
export class WishlistService {
  constructor(private readonly wishlistRepository: WishlistRepository) {}

  async addItem(owner: WishlistOwner, productId: string): Promise<WishlistItemResponseDto> {
    const product = await this.wishlistRepository.findProduct(productId);

    if (!product) {
      throw new NotFoundException('제품을 찾을 수 없습니다.');
    }

    const existingItem = await this.wishlistRepository.findExisting(owner, productId);

    if (existingItem) {
      throw new ConflictException('이미 찜한 제품입니다.');
    }

    const wishlistItem = this.wishlistRepository.create({
      userId: owner.userId ?? null,
      guestToken: owner.guestToken ?? null,
      productId,
    });
    const savedItem = await this.wishlistRepository.save(wishlistItem);

    const itemWithRelations = await this.wishlistRepository.findOneByIdWithRelations(savedItem.id);

    if (!itemWithRelations) {
      throw new NotFoundException('찜 목록 아이템을 찾을 수 없습니다.');
    }

    return new WishlistItemResponseDto(itemWithRelations);
  }

  async findAll(owner: WishlistOwner): Promise<WishlistItemResponseDto[]> {
    const wishlistItems = await this.wishlistRepository.findByOwner(owner);
    return wishlistItems.map((item) => new WishlistItemResponseDto(item));
  }

  async remove(owner: WishlistOwner, itemId: string): Promise<void> {
    const wishlistItem = await this.wishlistRepository.findOneById(itemId, owner);

    if (!wishlistItem) {
      throw new NotFoundException('찜 목록 아이템을 찾을 수 없습니다.');
    }

    await this.wishlistRepository.remove(wishlistItem);
  }

  async removeByProductId(owner: WishlistOwner, productId: string): Promise<void> {
    const wishlistItem = await this.wishlistRepository.findExisting(owner, productId);

    if (wishlistItem) {
      await this.wishlistRepository.remove(wishlistItem);
    }
  }

  async merge(userId: string, guestToken: string): Promise<WishlistItemResponseDto[]> {
    const guestItems = await this.wishlistRepository.findByGuestToken(guestToken);

    for (const guestItem of guestItems) {
      const existingItem = await this.wishlistRepository.findExisting(
        { userId },
        guestItem.productId,
      );

      if (!existingItem) {
        guestItem.userId = userId;
        guestItem.guestToken = null;
        await this.wishlistRepository.save(guestItem);
      }
    }

    // 병합 후 남은 guestToken 데이터 삭제 (중복이었던 항목)
    await this.wishlistRepository.deleteByGuestToken(guestToken);

    const mergedItems = await this.wishlistRepository.findByOwner({ userId });
    return mergedItems.map((item) => new WishlistItemResponseDto(item));
  }
}
