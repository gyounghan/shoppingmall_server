import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartRepository, CartOwner } from './repositories/cart.repository';
import { CartItem } from './entities/cart-item.entity';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

describe('CartService', () => {
  let service: CartService;

  const mockProduct = {
    id: 'prod-123',
    name: '상품',
    price: 10000,
    isActive: true,
  };

  const mockCartItem = {
    id: 'cart-123',
    userId: 'user-123',
    guestToken: null,
    productId: 'prod-123',
    optionId: null,
    quantity: 2,
    product: mockProduct,
    option: null,
    user: {} as any,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as CartItem;

  const mockGuestCartItem = {
    id: 'cart-456',
    userId: null,
    guestToken: 'guest-token-123',
    productId: 'prod-123',
    optionId: null,
    quantity: 1,
    product: mockProduct,
    option: null,
    user: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as CartItem;

  const mockCartRepository = {
    findProduct: jest.fn(),
    findOption: jest.fn(),
    findExisting: jest.fn(),
    findByOwner: jest.fn(),
    findOneById: jest.fn(),
    findOneByIdForDelete: jest.fn(),
    findOneByIdWithRelations: jest.fn(),
    findByGuestToken: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    deleteByOwner: jest.fn(),
    deleteByGuestToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: CartRepository, useValue: mockCartRepository },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─────────────────────────────────────────────────────────────
  // 회원 장바구니
  // ─────────────────────────────────────────────────────────────
  describe('addItem (회원)', () => {
    const owner: CartOwner = { userId: 'user-123' };

    it('새 장바구니 항목을 추가한다', async () => {
      const dto: CreateCartItemDto = { productId: 'prod-123', quantity: 2 };
      mockCartRepository.findProduct.mockResolvedValue(mockProduct);
      mockCartRepository.findExisting.mockResolvedValue(null);
      mockCartRepository.create.mockReturnValue(mockCartItem);
      mockCartRepository.save.mockResolvedValue(mockCartItem);
      mockCartRepository.findOneByIdWithRelations.mockResolvedValue({
        ...mockCartItem,
        product: mockProduct,
        option: null,
      });

      const result = await service.addItem(owner, dto);

      expect(mockCartRepository.findProduct).toHaveBeenCalledWith('prod-123');
      expect(mockCartRepository.create).toHaveBeenCalledWith({
        userId: 'user-123',
        guestToken: null,
        productId: 'prod-123',
        optionId: null,
        quantity: 2,
      });
      expect(result.quantity).toBe(2);
    });

    it('기존 항목이 있으면 수량을 증가시킨다', async () => {
      const dto: CreateCartItemDto = { productId: 'prod-123', quantity: 1 };
      mockCartRepository.findProduct.mockResolvedValue(mockProduct);
      mockCartRepository.findExisting.mockResolvedValue({ ...mockCartItem, quantity: 2 });
      mockCartRepository.save.mockResolvedValue({ ...mockCartItem, quantity: 3 });

      const result = await service.addItem(owner, dto);

      expect(mockCartRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ quantity: 3 }),
      );
    });

    it('상품이 없으면 NotFoundException을 던진다', async () => {
      mockCartRepository.findProduct.mockResolvedValue(null);

      await expect(
        service.addItem(owner, { productId: 'prod-123', quantity: 1 }),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.addItem(owner, { productId: 'prod-123', quantity: 1 }),
      ).rejects.toThrow('제품을 찾을 수 없습니다');
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 비회원 장바구니
  // ─────────────────────────────────────────────────────────────
  describe('addItem (비회원)', () => {
    const owner: CartOwner = { guestToken: 'guest-token-123' };

    it('비회원으로 장바구니에 추가한다', async () => {
      const dto: CreateCartItemDto = { productId: 'prod-123', quantity: 1 };
      mockCartRepository.findProduct.mockResolvedValue(mockProduct);
      mockCartRepository.findExisting.mockResolvedValue(null);
      mockCartRepository.create.mockReturnValue(mockGuestCartItem);
      mockCartRepository.save.mockResolvedValue(mockGuestCartItem);
      mockCartRepository.findOneByIdWithRelations.mockResolvedValue({
        ...mockGuestCartItem,
        product: mockProduct,
      });

      const result = await service.addItem(owner, dto);

      expect(mockCartRepository.create).toHaveBeenCalledWith({
        userId: null,
        guestToken: 'guest-token-123',
        productId: 'prod-123',
        optionId: null,
        quantity: 1,
      });
      expect(result.quantity).toBe(1);
    });
  });

  describe('findAll', () => {
    it('회원 장바구니 목록을 반환한다', async () => {
      mockCartRepository.findByOwner.mockResolvedValue([mockCartItem]);

      const result = await service.findAll({ userId: 'user-123' });

      expect(mockCartRepository.findByOwner).toHaveBeenCalledWith({ userId: 'user-123' });
      expect(result).toHaveLength(1);
    });

    it('비회원 장바구니 목록을 반환한다', async () => {
      mockCartRepository.findByOwner.mockResolvedValue([mockGuestCartItem]);

      const result = await service.findAll({ guestToken: 'guest-token-123' });

      expect(mockCartRepository.findByOwner).toHaveBeenCalledWith({ guestToken: 'guest-token-123' });
      expect(result).toHaveLength(1);
    });
  });

  describe('update', () => {
    it('수량을 수정한다', async () => {
      const dto: UpdateCartItemDto = { quantity: 5 };
      mockCartRepository.findOneById.mockResolvedValue(mockCartItem);
      mockCartRepository.save.mockResolvedValue({ ...mockCartItem, quantity: 5 });

      const result = await service.update({ userId: 'user-123' }, 'cart-123', dto);

      expect(result.quantity).toBe(5);
    });

    it('항목이 없으면 NotFoundException을 던진다', async () => {
      mockCartRepository.findOneById.mockResolvedValue(null);

      await expect(
        service.update({ userId: 'user-123' }, 'cart-123', { quantity: 1 }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('항목을 삭제한다', async () => {
      mockCartRepository.findOneByIdForDelete.mockResolvedValue(mockCartItem);

      await service.remove({ userId: 'user-123' }, 'cart-123');

      expect(mockCartRepository.remove).toHaveBeenCalledWith(mockCartItem);
    });

    it('항목이 없으면 NotFoundException을 던진다', async () => {
      mockCartRepository.findOneByIdForDelete.mockResolvedValue(null);

      await expect(service.remove({ userId: 'user-123' }, 'cart-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('clear', () => {
    it('사용자 장바구니를 비운다', async () => {
      await service.clear({ userId: 'user-123' });

      expect(mockCartRepository.deleteByOwner).toHaveBeenCalledWith({ userId: 'user-123' });
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 병합
  // ─────────────────────────────────────────────────────────────
  describe('merge', () => {
    it('비회원 장바구니를 회원에게 병합한다', async () => {
      mockCartRepository.findByGuestToken.mockResolvedValue([mockGuestCartItem]);
      mockCartRepository.findExisting.mockResolvedValue(null);
      mockCartRepository.save.mockResolvedValue({
        ...mockGuestCartItem,
        userId: 'user-123',
        guestToken: null,
      });
      mockCartRepository.deleteByGuestToken.mockResolvedValue(undefined);
      mockCartRepository.findByOwner.mockResolvedValue([
        { ...mockGuestCartItem, userId: 'user-123', guestToken: null },
      ]);

      const result = await service.merge('user-123', 'guest-token-123');

      expect(mockCartRepository.findByGuestToken).toHaveBeenCalledWith('guest-token-123');
      expect(mockCartRepository.deleteByGuestToken).toHaveBeenCalledWith('guest-token-123');
      expect(result).toHaveLength(1);
    });

    it('중복 상품이면 수량을 합산한다', async () => {
      const existingUserItem = { ...mockCartItem, quantity: 2 };
      mockCartRepository.findByGuestToken.mockResolvedValue([
        { ...mockGuestCartItem, quantity: 3 },
      ]);
      mockCartRepository.findExisting.mockResolvedValue(existingUserItem);
      mockCartRepository.save.mockResolvedValue({ ...existingUserItem, quantity: 5 });
      mockCartRepository.deleteByGuestToken.mockResolvedValue(undefined);
      mockCartRepository.findByOwner.mockResolvedValue([
        { ...existingUserItem, quantity: 5 },
      ]);

      const result = await service.merge('user-123', 'guest-token-123');

      expect(mockCartRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ quantity: 5 }),
      );
    });

    it('비회원 장바구니가 비어있으면 빈 배열을 반환한다', async () => {
      mockCartRepository.findByGuestToken.mockResolvedValue([]);
      mockCartRepository.deleteByGuestToken.mockResolvedValue(undefined);
      mockCartRepository.findByOwner.mockResolvedValue([]);

      const result = await service.merge('user-123', 'guest-token-123');

      expect(result).toHaveLength(0);
    });
  });
});
