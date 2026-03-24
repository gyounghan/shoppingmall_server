import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { WishlistRepository, WishlistOwner } from './repositories/wishlist.repository';

describe('WishlistService', () => {
  let service: WishlistService;

  const mockProduct = {
    id: 'prod-123',
    name: '상품',
    price: 10000,
    isActive: true,
  };

  const mockWishlistItem = {
    id: 'wish-123',
    userId: 'user-123',
    guestToken: null,
    productId: 'prod-123',
    product: mockProduct,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockGuestWishlistItem = {
    id: 'wish-456',
    userId: null,
    guestToken: 'guest-token-123',
    productId: 'prod-123',
    product: mockProduct,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockWishlistRepository = {
    findProduct: jest.fn(),
    findExisting: jest.fn(),
    findByOwner: jest.fn(),
    findOneById: jest.fn(),
    findOneByIdWithRelations: jest.fn(),
    findByGuestToken: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    deleteByGuestToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WishlistService,
        { provide: WishlistRepository, useValue: mockWishlistRepository },
      ],
    }).compile();

    service = module.get<WishlistService>(WishlistService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─────────────────────────────────────────────────────────────
  // 회원 찜
  // ─────────────────────────────────────────────────────────────
  describe('addItem (회원)', () => {
    const owner: WishlistOwner = { userId: 'user-123' };

    it('위시리스트에 상품을 추가한다', async () => {
      mockWishlistRepository.findProduct.mockResolvedValue(mockProduct);
      mockWishlistRepository.findExisting.mockResolvedValue(null);
      mockWishlistRepository.create.mockReturnValue(mockWishlistItem);
      mockWishlistRepository.save.mockResolvedValue(mockWishlistItem);
      mockWishlistRepository.findOneByIdWithRelations.mockResolvedValue({
        ...mockWishlistItem,
        product: mockProduct,
      });

      const result = await service.addItem(owner, 'prod-123');

      expect(mockWishlistRepository.findProduct).toHaveBeenCalledWith('prod-123');
      expect(result.productId).toBe('prod-123');
    });

    it('이미 찜한 상품이면 ConflictException을 던진다', async () => {
      mockWishlistRepository.findProduct.mockResolvedValue(mockProduct);
      mockWishlistRepository.findExisting.mockResolvedValue(mockWishlistItem);

      await expect(service.addItem(owner, 'prod-123')).rejects.toThrow(
        ConflictException,
      );
      await expect(service.addItem(owner, 'prod-123')).rejects.toThrow(
        '이미 찜한 제품입니다',
      );
    });

    it('상품이 없으면 NotFoundException을 던진다', async () => {
      mockWishlistRepository.findProduct.mockResolvedValue(null);

      await expect(service.addItem(owner, 'prod-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 비회원 찜
  // ─────────────────────────────────────────────────────────────
  describe('addItem (비회원)', () => {
    const owner: WishlistOwner = { guestToken: 'guest-token-123' };

    it('비회원으로 찜에 추가한다', async () => {
      mockWishlistRepository.findProduct.mockResolvedValue(mockProduct);
      mockWishlistRepository.findExisting.mockResolvedValue(null);
      mockWishlistRepository.create.mockReturnValue(mockGuestWishlistItem);
      mockWishlistRepository.save.mockResolvedValue(mockGuestWishlistItem);
      mockWishlistRepository.findOneByIdWithRelations.mockResolvedValue({
        ...mockGuestWishlistItem,
        product: mockProduct,
      });

      const result = await service.addItem(owner, 'prod-123');

      expect(mockWishlistRepository.create).toHaveBeenCalledWith({
        userId: null,
        guestToken: 'guest-token-123',
        productId: 'prod-123',
      });
      expect(result.productId).toBe('prod-123');
    });
  });

  describe('findAll', () => {
    it('회원 위시리스트를 반환한다', async () => {
      mockWishlistRepository.findByOwner.mockResolvedValue([mockWishlistItem]);

      const result = await service.findAll({ userId: 'user-123' });

      expect(mockWishlistRepository.findByOwner).toHaveBeenCalledWith({ userId: 'user-123' });
      expect(result).toHaveLength(1);
    });

    it('비회원 위시리스트를 반환한다', async () => {
      mockWishlistRepository.findByOwner.mockResolvedValue([mockGuestWishlistItem]);

      const result = await service.findAll({ guestToken: 'guest-token-123' });

      expect(mockWishlistRepository.findByOwner).toHaveBeenCalledWith({ guestToken: 'guest-token-123' });
      expect(result).toHaveLength(1);
    });
  });

  describe('remove', () => {
    it('항목을 삭제한다', async () => {
      mockWishlistRepository.findOneById.mockResolvedValue(mockWishlistItem);

      await service.remove({ userId: 'user-123' }, 'wish-123');

      expect(mockWishlistRepository.remove).toHaveBeenCalledWith(mockWishlistItem);
    });

    it('항목이 없으면 NotFoundException을 던진다', async () => {
      mockWishlistRepository.findOneById.mockResolvedValue(null);

      await expect(service.remove({ userId: 'user-123' }, 'wish-123')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.remove({ userId: 'user-123' }, 'wish-123')).rejects.toThrow(
        '찜 목록 아이템을 찾을 수 없습니다',
      );
    });
  });

  describe('removeByProductId', () => {
    it('상품ID로 항목을 삭제한다', async () => {
      mockWishlistRepository.findExisting.mockResolvedValue(mockWishlistItem);

      await service.removeByProductId({ userId: 'user-123' }, 'prod-123');

      expect(mockWishlistRepository.remove).toHaveBeenCalledWith(mockWishlistItem);
    });

    it('항목이 없으면 아무것도 하지 않는다', async () => {
      mockWishlistRepository.findExisting.mockResolvedValue(null);

      await service.removeByProductId({ userId: 'user-123' }, 'prod-123');

      expect(mockWishlistRepository.remove).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────────────────────
  // 병합
  // ─────────────────────────────────────────────────────────────
  describe('merge', () => {
    it('비회원 찜을 회원에게 병합한다', async () => {
      mockWishlistRepository.findByGuestToken.mockResolvedValue([mockGuestWishlistItem]);
      mockWishlistRepository.findExisting.mockResolvedValue(null);
      mockWishlistRepository.save.mockResolvedValue({
        ...mockGuestWishlistItem,
        userId: 'user-123',
        guestToken: null,
      });
      mockWishlistRepository.deleteByGuestToken.mockResolvedValue(undefined);
      mockWishlistRepository.findByOwner.mockResolvedValue([
        { ...mockGuestWishlistItem, userId: 'user-123', guestToken: null },
      ]);

      const result = await service.merge('user-123', 'guest-token-123');

      expect(mockWishlistRepository.findByGuestToken).toHaveBeenCalledWith('guest-token-123');
      expect(mockWishlistRepository.deleteByGuestToken).toHaveBeenCalledWith('guest-token-123');
      expect(result).toHaveLength(1);
    });

    it('중복 상품이면 비회원 항목을 무시한다', async () => {
      mockWishlistRepository.findByGuestToken.mockResolvedValue([mockGuestWishlistItem]);
      mockWishlistRepository.findExisting.mockResolvedValue(mockWishlistItem); // 이미 존재
      mockWishlistRepository.deleteByGuestToken.mockResolvedValue(undefined);
      mockWishlistRepository.findByOwner.mockResolvedValue([mockWishlistItem]);

      const result = await service.merge('user-123', 'guest-token-123');

      // save는 호출되지 않음 (중복이므로)
      expect(mockWishlistRepository.save).not.toHaveBeenCalled();
      expect(result).toHaveLength(1);
    });

    it('비회원 찜이 비어있으면 빈 배열을 반환한다', async () => {
      mockWishlistRepository.findByGuestToken.mockResolvedValue([]);
      mockWishlistRepository.deleteByGuestToken.mockResolvedValue(undefined);
      mockWishlistRepository.findByOwner.mockResolvedValue([]);

      const result = await service.merge('user-123', 'guest-token-123');

      expect(result).toHaveLength(0);
    });
  });
});
