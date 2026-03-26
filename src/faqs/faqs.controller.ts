import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FaqsService } from './faqs.service';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { FaqResponseDto } from './dto/faq-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/entities/user.entity';

@ApiTags('FAQ')
@Controller('faqs')
export class FaqsController {
  constructor(private readonly faqsService: FaqsService) {}

  @Get()
  @ApiOperation({ summary: 'FAQ 목록 조회 (누구나, 카테고리 필터 가능)' })
  @ApiQuery({ name: 'category', required: false, description: '카테고리 필터' })
  @ApiResponse({ status: 200, description: 'FAQ 목록 반환' })
  async findAll(@Query('category') category?: string): Promise<FaqResponseDto[]> {
    return this.faqsService.findAll(category);
  }

  @Get('categories')
  @ApiOperation({ summary: 'FAQ 카테고리 목록 조회' })
  @ApiResponse({ status: 200, description: '카테고리 목록 반환' })
  async findCategories(): Promise<string[]> {
    return this.faqsService.findCategories();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'FAQ 등록 (관리자)' })
  @ApiResponse({ status: 201, description: '등록 성공', type: FaqResponseDto })
  async create(@Body() dto: CreateFaqDto): Promise<FaqResponseDto> {
    return this.faqsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'FAQ 수정 (관리자)' })
  @ApiParam({ name: 'id', description: 'FAQ ID' })
  @ApiResponse({ status: 200, description: '수정 성공', type: FaqResponseDto })
  @ApiResponse({ status: 404, description: 'FAQ 없음' })
  async update(@Param('id') id: string, @Body() dto: UpdateFaqDto): Promise<FaqResponseDto> {
    return this.faqsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'FAQ 삭제 (관리자)' })
  @ApiParam({ name: 'id', description: 'FAQ ID' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.faqsService.remove(id);
  }
}
