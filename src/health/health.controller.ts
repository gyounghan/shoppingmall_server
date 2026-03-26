import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';

@ApiTags('헬스체크')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: '서버 및 DB 상태 확인' })
  @ApiResponse({ status: 200, description: '서버 정상' })
  @ApiResponse({ status: 503, description: '서비스 이용 불가' })
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
    ]);
  }
}
