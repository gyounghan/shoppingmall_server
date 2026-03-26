import { Test, TestingModule } from '@nestjs/testing';
import { ConsultingService } from './consulting.service';
import { ConsultingRepository } from './repositories/consulting.repository';
import { CreateConsultingRequestDto } from './dto/create-consulting-request.dto';
import { QueryConsultingDto } from './dto/query-consulting.dto';
import { ConsultingRequestStatus } from './entities/consulting-request.entity';

describe('ConsultingService', () => {
  let service: ConsultingService;

  const mockRequest = {
    id: 'req-123',
    userId: 'user-123',
    title: '컨설팅 제목',
    content: '내용',
    status: 'PENDING',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockConsultingRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findByUser: jest.fn(),
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsultingService,
        {
          provide: ConsultingRepository,
          useValue: mockConsultingRepository,
        },
      ],
    }).compile();

    service = module.get<ConsultingService>(ConsultingService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('컨설팅 신청을 생성한다', async () => {
      const dto: CreateConsultingRequestDto = {
        title: '컨설팅 제목',
        content: '내용',
      };
      mockConsultingRepository.create.mockReturnValue(mockRequest);
      mockConsultingRepository.save.mockResolvedValue(mockRequest);

      const result = await service.create('user-123', dto);

      expect(mockConsultingRepository.create).toHaveBeenCalledWith({
        userId: 'user-123',
        title: dto.title,
        content: dto.content,
      });
      expect(result.id).toBe('req-123');
      expect(result.title).toBe(dto.title);
      expect(result.status).toBe('PENDING');
    });
  });

  describe('findAll (관리자)', () => {
    it('전체 상담 목록을 페이지네이션으로 반환한다', async () => {
      mockConsultingRepository.findAll.mockResolvedValue([[mockRequest], 1]);

      const query: QueryConsultingDto = { page: 1, take: 20 };
      const result = await service.findAll(query);

      expect(mockConsultingRepository.findAll).toHaveBeenCalledWith(query);
      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.take).toBe(20);
    });

    it('status 필터로 조회할 수 있다', async () => {
      const completedRequest = { ...mockRequest, status: ConsultingRequestStatus.COMPLETED };
      mockConsultingRepository.findAll.mockResolvedValue([[completedRequest], 1]);

      const query: QueryConsultingDto = { page: 1, take: 20, status: ConsultingRequestStatus.COMPLETED };
      const result = await service.findAll(query);

      expect(result.data[0].status).toBe(ConsultingRequestStatus.COMPLETED);
    });

    it('데이터가 없으면 빈 배열을 반환한다', async () => {
      mockConsultingRepository.findAll.mockResolvedValue([[], 0]);

      const query: QueryConsultingDto = { page: 1, take: 20 };
      const result = await service.findAll(query);

      expect(result.data).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('findMine', () => {
    it('사용자의 컨설팅 목록을 반환한다', async () => {
      mockConsultingRepository.findByUser.mockResolvedValue([mockRequest]);

      const result = await service.findMine('user-123');

      expect(mockConsultingRepository.findByUser).toHaveBeenCalledWith('user-123');
      expect(result).toHaveLength(1);
      expect(result[0].userId).toBe('user-123');
    });
  });
});
