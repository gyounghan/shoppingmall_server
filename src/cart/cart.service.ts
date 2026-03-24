import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartItemResponseDto } from './dto/cart-item-response.dto';
import { CartRepository, CartOwner } from './repositories/cart.repository';

@Injectable()
export class CartService {
  constructor(private readonly cartRepository: CartRepository) {}

  async addItem(
    owner: CartOwner,
    createCartItemDto: CreateCartItemDto,
  ): Promise<CartItemResponseDto> {
    const product = await this.cartRepository.findProduct(createCartItemDto.productId);

    if (!product) {
      throw new NotFoundException('제품을 찾을 수 없습니다.');
    }

    if (createCartItemDto.optionId) {
      const option = await this.cartRepository.findOption(
        createCartItemDto.optionId,
        createCartItemDto.productId,
      );

      if (!option) {
        throw new NotFoundException('옵션을 찾을 수 없습니다.');
      }
    }

    const existingItem = await this.cartRepository.findExisting(
      owner,
      createCartItemDto.productId,
      createCartItemDto.optionId ?? null,
    );

    if (existingItem) {
      existingItem.quantity += createCartItemDto.quantity;
      const updatedItem = await this.cartRepository.save(existingItem);
      return new CartItemResponseDto(updatedItem);
    }

    const cartItem = this.cartRepository.create({
      userId: owner.userId ?? null,
      guestToken: owner.guestToken ?? null,
      productId: createCartItemDto.productId,
      optionId: createCartItemDto.optionId ?? null,
      quantity: createCartItemDto.quantity,
    });

    const savedItem = await this.cartRepository.save(cartItem);
    const itemWithRelations = await this.cartRepository.findOneByIdWithRelations(savedItem.id);

    if (!itemWithRelations) {
      throw new NotFoundException('장바구니 아이템을 찾을 수 없습니다.');
    }

    return new CartItemResponseDto(itemWithRelations);
  }

  async findAll(owner: CartOwner): Promise<CartItemResponseDto[]> {
    const cartItems = await this.cartRepository.findByOwner(owner);
    return cartItems.map((item) => new CartItemResponseDto(item));
  }

  async update(
    owner: CartOwner,
    itemId: string,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<CartItemResponseDto> {
    const cartItem = await this.cartRepository.findOneById(itemId, owner);

    if (!cartItem) {
      throw new NotFoundException('장바구니 아이템을 찾을 수 없습니다.');
    }

    cartItem.quantity = updateCartItemDto.quantity;
    const updatedItem = await this.cartRepository.save(cartItem);

    return new CartItemResponseDto(updatedItem);
  }

  async remove(owner: CartOwner, itemId: string): Promise<void> {
    const cartItem = await this.cartRepository.findOneByIdForDelete(itemId, owner);

    if (!cartItem) {
      throw new NotFoundException('장바구니 아이템을 찾을 수 없습니다.');
    }

    await this.cartRepository.remove(cartItem);
  }

  async clear(owner: CartOwner): Promise<void> {
    await this.cartRepository.deleteByOwner(owner);
  }

  async merge(userId: string, guestToken: string): Promise<CartItemResponseDto[]> {
    const guestItems = await this.cartRepository.findByGuestToken(guestToken);

    for (const guestItem of guestItems) {
      const existingItem = await this.cartRepository.findExisting(
        { userId },
        guestItem.productId,
        guestItem.optionId,
      );

      if (existingItem) {
        existingItem.quantity += guestItem.quantity;
        await this.cartRepository.save(existingItem);
      } else {
        guestItem.userId = userId;
        guestItem.guestToken = null;
        await this.cartRepository.save(guestItem);
      }
    }

    // 병합 후 남은 guestToken 데이터 삭제 (중복 합산된 항목)
    await this.cartRepository.deleteByGuestToken(guestToken);

    const mergedItems = await this.cartRepository.findByOwner({ userId });
    return mergedItems.map((item) => new CartItemResponseDto(item));
  }
}
