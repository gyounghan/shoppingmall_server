import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { User, UserRole } from './entities/user.entity';

/**
 * 관리자 계정 시드
 * 이메일: admin  / 비밀번호: admin
 */
export async function seedAdmin(dataSource: DataSource): Promise<User> {
  const userRepo = dataSource.getRepository(User);

  let admin = await userRepo.findOne({ where: { email: 'admin' } });

  if (!admin) {
    const hashedPassword = await bcrypt.hash('admin', 10);
    admin = userRepo.create({
      email: 'admin',
      password: hashedPassword,
      name: '관리자',
      role: UserRole.ADMIN,
      isActive: true,
    });
    await userRepo.save(admin);
    console.log('✓ 관리자 계정 생성: admin / admin');
  } else {
    console.log('- 관리자 계정 이미 존재: admin');
  }

  return admin;
}
