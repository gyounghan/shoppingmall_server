import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../entities/user.entity';
import { User } from '../entities/user.entity';

class AuthUserDto {
  @ApiProperty({ description: '사용자 ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: '이메일', example: 'user@example.com' })
  email: string;

  @ApiProperty({ description: '이름', example: '홍길동' })
  name: string;

  @ApiProperty({ description: '전화번호', nullable: true, example: '010-1234-5678' })
  phone: string | null;

  @ApiProperty({ description: '사용자 권한', enum: UserRole, example: UserRole.CUSTOMER })
  role: UserRole;

  @ApiProperty({ description: '낚시 포인트', example: 0 })
  fishingPoints: number;
}

export class AuthResponseDto {
  @ApiProperty({ description: '사용자 정보', type: AuthUserDto })
  user: {
    id: string;
    email: string;
    name: string;
    phone: string | null;
    role: UserRole;
    fishingPoints: number;
  };

  @ApiProperty({ description: '액세스 토큰', example: 'eyJhbGciOiJIUzI1NiIs...' })
  accessToken: string;

  @ApiProperty({ description: '리프레시 토큰', example: 'eyJhbGciOiJIUzI1NiIs...' })
  refreshToken: string;

  @ApiProperty({ description: '토큰 만료 시간(초)', example: 900 })
  expiresIn: number;

  constructor(
    user: User,
    accessToken: string,
    refreshToken: string,
    expiresInSeconds: number,
  ) {
    this.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      fishingPoints: user.fishingPoints,
    };
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.expiresIn = expiresInSeconds;
  }
}
