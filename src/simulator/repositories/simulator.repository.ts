import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SimulatorSet, SimulatorType } from '../entities/simulator-set.entity';
import { SimulatorSetItem } from '../entities/simulator-set-item.entity';
import { QuerySimulatorSetDto } from '../dto/query-simulator-set.dto';
import { UserRole } from '../../auth/entities/user.entity';

@Injectable()
export class SimulatorRepository {
  constructor(
    @InjectRepository(SimulatorSet)
    private readonly simulatorSetRepo: Repository<SimulatorSet>,
    @InjectRepository(SimulatorSetItem)
    private readonly simulatorSetItemRepo: Repository<SimulatorSetItem>,
  ) {}

  countByUser(userId: string): Promise<number> {
    return this.simulatorSetRepo.count({ where: { userId } });
  }

  countByUserAndType(userId: string, type: import('../entities/simulator-set.entity').SimulatorType): Promise<number> {
    return this.simulatorSetRepo.count({ where: { userId, type } });
  }

  createSet(data: Partial<SimulatorSet>): SimulatorSet {
    return this.simulatorSetRepo.create(data as SimulatorSet);
  }

  saveSet(set: SimulatorSet): Promise<SimulatorSet> {
    return this.simulatorSetRepo.save(set);
  }

  removeSet(set: SimulatorSet): Promise<SimulatorSet> {
    return this.simulatorSetRepo.remove(set);
  }

  createItem(data: Partial<SimulatorSetItem>): SimulatorSetItem {
    return this.simulatorSetItemRepo.create(data as SimulatorSetItem);
  }

  saveItems(items: SimulatorSetItem[]): Promise<SimulatorSetItem[]> {
    return this.simulatorSetItemRepo.save(items);
  }

  findItemsBySetId(simulatorSetId: string): Promise<SimulatorSetItem[]> {
    return this.simulatorSetItemRepo.find({
      where: { simulatorSetId },
      relations: ['product', 'category'],
    });
  }

  deleteItemsBySetId(simulatorSetId: string): Promise<void> {
    return this.simulatorSetItemRepo
      .delete({ simulatorSetId })
      .then(() => undefined);
  }

  /**
   * 관리자가 등록한 공개 세트 조회 (인증 불필요)
   * users 테이블 JOIN → role = 'admin' 인 유저의 세트만 반환
   */
  findAdminPresets(type?: SimulatorType): Promise<SimulatorSet[]> {
    const qb = this.simulatorSetRepo
      .createQueryBuilder('set')
      .leftJoinAndSelect('set.user', 'user')
      .where('user.role = :role', { role: UserRole.ADMIN })
      .andWhere('set.isActive = true')
      .orderBy('set.type', 'ASC')
      .addOrderBy('set.createdAt', 'ASC');

    if (type) {
      qb.andWhere('set.type = :type', { type });
    }

    return qb.getMany();
  }

  findSetByIdAndUser(id: string, userId: string): Promise<SimulatorSet | null> {
    return this.simulatorSetRepo.findOne({ where: { id, userId }, relations: ['user'] });
  }

  async findAllByUser(
    userId: string,
    queryDto: QuerySimulatorSetDto,
  ): Promise<[SimulatorSet[], number]> {
    const { search, isActive, page = 1, take = 20 } = queryDto;

    const { type } = queryDto;

    const qb = this.simulatorSetRepo
      .createQueryBuilder('set')
      .leftJoinAndSelect('set.user', 'user')
      .where('set.userId = :userId', { userId });

    if (type) {
      qb.andWhere('set.type = :type', { type });
    }
    if (search) {
      qb.andWhere('set.name LIKE :search', { search: `%${search}%` });
    }
    if (isActive !== undefined) {
      qb.andWhere('set.isActive = :isActive', { isActive });
    }

    qb.orderBy('set.createdAt', 'DESC').skip((page - 1) * take).take(take);

    return qb.getManyAndCount();
  }
}
