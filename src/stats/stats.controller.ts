import { Controller, Get, Post, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StatsService } from './stats.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

@ApiTags('통계')
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '운영 통계 조회 (관리자)' })
  @ApiResponse({ status: 200, description: '통계 반환' })
  async getStats() {
    return this.statsService.getStats();
  }

  @Post('visit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '방문자 카운트 증가 (공개)' })
  @ApiResponse({ status: 200, description: '방문 기록' })
  async recordVisit() {
    return this.statsService.recordVisit();
  }
}
