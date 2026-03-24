import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './repositories/orders.repository';
import { CreateOrderDto, CreateGuestOrderDto } from './dto/create-order.dto';
import {
  OrderNotFoundException,
  ProductNotFoundException,
} from '../common/exceptions';

/**
 * OrdersService 단위 테스트
 *
 * 트랜잭션 Mock 방법:
 * DataSource.transaction()은 콜백 함수를 받아 EntityManager를 주입합니다.
 * 테스트에서는 실제 DB 연결 없이 콜백이 실행되도록 mock합니다.
 */
describe('OrdersService', () => {
  let service: OrdersService;

  // ─── 테스트용 데이터 ───
  const mockProduct = {
    id: 'prod-123',
    price: 10000,
    isActive: true,
  };

  const mockOrder = {
    id: 'order-123',
    orderNumber: 'MJ20250115143045123456',
    userId: 'user-123',
    guestName: null,
    guestEmail: null,
    guestPhone: null,
    recipientName: null,
    recipientPhone: null,
    postalCode: null,
    address: null,
    addressDetail: null,
    totalAmount: 20000,
    status: 'PENDING',
    note: null,
    user: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockOrderItem = {
    id: 'item-123',
    orderId: 'order-123',
    productId: 'prod-123',
    optionId: null,
    quantity: 2,
    unitPrice: 10000,
  };

  const mockPayment = {
    id: 'pay-123',
    orderId: 'order-123',
    merchantUid: 'MJ20250115143045ABCDEF',
    paymentMethod: 'CARD',
    amount: 20000,
    status: 'PENDING',
    pgTid: null,
    pgProvider: 'inicis',
    pgResultCode: null,
    pgResultMessage: null,
    approvedAt: null,
    cardNumber: null,
    cardCompany: null,
    bankName: null,
    buyerName: null,
    buyerEmail: null,
    meta: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // ─── Mock: OrdersRepository ───
  const mockOrdersRepository = {
    findProductsByIds: jest.fn(),
    saveOrderTx: jest.fn(),
    saveOrderItemsTx: jest.fn(),
    findGuestOrder: jest.fn(),
    findOrdersByUser: jest.fn(),
    findItemsByOrderId: jest.fn(),
    findPaymentByOrderId: jest.fn(),
  };

  // ─── Mock: DataSource ───
  const mockDataSource = {
    transaction: jest.fn().mockImplementation(async (cb) => cb({})),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: OrdersRepository, useValue: mockOrdersRepository },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    jest.clearAllMocks();

    mockDataSource.transaction.mockImplementation(async (cb) => cb({}));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ─────────────────────────────────────────────────────────────
  // create
  // ─────────────────────────────────────────────────────────────
  describe('create', () => {
    it('주문을 생성한다 (Payment는 별도 생성)', async () => {
      const dto: CreateOrderDto = {
        items: [{ productId: 'prod-123', quantity: 2 }],
      };

      mockOrdersRepository.findProductsByIds.mockResolvedValue([mockProduct]);
      mockOrdersRepository.saveOrderTx.mockResolvedValue(mockOrder);
      mockOrdersRepository.saveOrderItemsTx.mockResolvedValue([mockOrderItem]);

      const result = await service.create('user-123', dto);

      expect(mockDataSource.transaction).toHaveBeenCalled();
      expect(mockOrdersRepository.findProductsByIds).toHaveBeenCalledWith(['prod-123']);
      expect(result.totalAmount).toBe(20000);
      expect(result.orderNumber).toBe('MJ20250115143045123456');
      expect(result.items).toHaveLength(1);
      // Payment는 주문 생성 시 함께 생성되지 않음
      expect(result.payment).toBeNull();
    });

    it('존재하지 않는 상품이 있으면 ProductNotFoundException을 던진다', async () => {
      const dto: CreateOrderDto = {
        items: [{ productId: 'nonexistent', quantity: 1 }],
      };
      mockOrdersRepository.findProductsByIds.mockResolvedValue([]);

      await expect(service.create('user-123', dto)).rejects.toThrow(ProductNotFoundException);
      await expect(service.create('user-123', dto)).rejects.toThrow('상품을 찾을 수 없습니다');
    });

    it('비회원 주문 시 guest 정보로 생성한다', async () => {
      const dto: CreateGuestOrderDto = {
        guestName: '비회원',
        guestEmail: 'guest@test.com',
        guestPhone: '010-1234-5678',
        items: [{ productId: 'prod-123', quantity: 1 }],
      };
      const guestOrder = {
        ...mockOrder,
        id: 'order-guest',
        userId: null,
        totalAmount: 10000,
        guestName: '비회원',
        guestEmail: 'guest@test.com',
        guestPhone: '010-1234-5678',
      };
      const guestOrderItem = { ...mockOrderItem, orderId: 'order-guest', unitPrice: 10000 };

      mockOrdersRepository.findProductsByIds.mockResolvedValue([mockProduct]);
      mockOrdersRepository.saveOrderTx.mockResolvedValue(guestOrder);
      mockOrdersRepository.saveOrderItemsTx.mockResolvedValue([guestOrderItem]);

      const result = await service.create(null, dto);

      expect(mockOrdersRepository.saveOrderTx).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          guestName: '비회원',
          guestEmail: 'guest@test.com',
          guestPhone: '010-1234-5678',
          userId: null,
        }),
      );
      expect(result.totalAmount).toBe(10000);
    });

    it('배송지 정보를 포함하여 주문을 생성한다', async () => {
      const dto: CreateOrderDto = {
        items: [{ productId: 'prod-123', quantity: 1 }],
        recipientName: '홍길동',
        recipientPhone: '010-9876-5432',
        postalCode: '12345',
        address: '서울시 강남구',
        addressDetail: '101호',
      };

      const orderWithAddress = {
        ...mockOrder,
        recipientName: '홍길동',
        recipientPhone: '010-9876-5432',
        postalCode: '12345',
        address: '서울시 강남구',
        addressDetail: '101호',
      };

      mockOrdersRepository.findProductsByIds.mockResolvedValue([mockProduct]);
      mockOrdersRepository.saveOrderTx.mockResolvedValue(orderWithAddress);
      mockOrdersRepository.saveOrderItemsTx.mockResolvedValue([mockOrderItem]);

      const result = await service.create('user-123', dto);

      expect(mockOrdersRepository.saveOrderTx).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          recipientName: '홍길동',
          recipientPhone: '010-9876-5432',
          postalCode: '12345',
          address: '서울시 강남구',
          addressDetail: '101호',
        }),
      );
      expect(result.recipientName).toBe('홍길동');
    });

    it('트랜잭션 내부에서 예외 발생 시 롤백된다', async () => {
      const dto: CreateOrderDto = {
        items: [{ productId: 'prod-123', quantity: 1 }],
      };
      mockOrdersRepository.findProductsByIds.mockResolvedValue([mockProduct]);
      mockOrdersRepository.saveOrderTx.mockResolvedValue(mockOrder);
      mockOrdersRepository.saveOrderItemsTx.mockRejectedValue(new Error('DB 연결 오류'));

      await expect(service.create('user-123', dto)).rejects.toThrow('DB 연결 오류');
    });
  });

  // ─────────────────────────────────────────────────────────────
  // findByGuestOrderId
  // ─────────────────────────────────────────────────────────────
  describe('findByGuestOrderId', () => {
    it('이메일이 일치하는 비회원 주문을 조회한다', async () => {
      const guestOrder = { ...mockOrder, userId: null, guestEmail: 'guest@test.com' };
      mockOrdersRepository.findGuestOrder.mockResolvedValue(guestOrder);
      mockOrdersRepository.findItemsByOrderId.mockResolvedValue([mockOrderItem]);
      mockOrdersRepository.findPaymentByOrderId.mockResolvedValue(mockPayment);

      const result = await service.findByGuestOrderId('order-123', 'guest@test.com');

      expect(result.id).toBe('order-123');
      expect(result.guestEmail).toBe('guest@test.com');
    });

    it('결제 정보가 없어도 주문을 조회할 수 있다', async () => {
      const guestOrder = { ...mockOrder, userId: null, guestEmail: 'guest@test.com' };
      mockOrdersRepository.findGuestOrder.mockResolvedValue(guestOrder);
      mockOrdersRepository.findItemsByOrderId.mockResolvedValue([mockOrderItem]);
      mockOrdersRepository.findPaymentByOrderId.mockResolvedValue(null);

      const result = await service.findByGuestOrderId('order-123', 'guest@test.com');

      expect(result.id).toBe('order-123');
      expect(result.payment).toBeNull();
    });

    it('주문이 없으면 OrderNotFoundException을 던진다', async () => {
      mockOrdersRepository.findGuestOrder.mockResolvedValue(null);

      await expect(
        service.findByGuestOrderId('order-123', 'wrong@test.com'),
      ).rejects.toThrow(OrderNotFoundException);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // findMine
  // ─────────────────────────────────────────────────────────────
  describe('findMine', () => {
    it('사용자의 주문 목록을 반환한다', async () => {
      mockOrdersRepository.findOrdersByUser.mockResolvedValue([mockOrder]);
      mockOrdersRepository.findItemsByOrderId.mockResolvedValue([mockOrderItem]);
      mockOrdersRepository.findPaymentByOrderId.mockResolvedValue(mockPayment);

      const result = await service.findMine('user-123');

      expect(mockOrdersRepository.findOrdersByUser).toHaveBeenCalledWith('user-123');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('order-123');
    });

    it('주문이 없으면 빈 배열을 반환한다', async () => {
      mockOrdersRepository.findOrdersByUser.mockResolvedValue([]);

      const result = await service.findMine('user-123');

      expect(result).toHaveLength(0);
    });
  });
});
