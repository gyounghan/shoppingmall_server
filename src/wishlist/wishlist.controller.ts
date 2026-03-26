import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiBody } from '@nestjs/swagger';
import { WishlistService } from './wishlist.service';
import { WishlistItemResponseDto } from './dto/wishlist-item-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('찜 목록')
@ApiBearerAuth()
@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '찜 목록에 상품 추가' })
  @ApiBody({ schema: { properties: { productId: { type: 'string', format: 'uuid', description: '상품 ID' } }, required: ['productId'] } })
  @ApiResponse({ status: 201, description: '찜 추가 성공', type: WishlistItemResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async addItem(
    @Request() req,
    @Body('productId', ParseUUIDPipe) productId: string,
  ): Promise<WishlistItemResponseDto> {
    return this.wishlistService.addItem(req.user.id, productId);
  }

  @Get()
  @ApiOperation({ summary: '찜 목록 조회' })
  @ApiResponse({ status: 200, description: '찜 목록 반환', type: [WishlistItemResponseDto] })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findAll(@Request() req): Promise<WishlistItemResponseDto[]> {
    return this.wishlistService.findAll(req.user.id);
  }

  @Delete(':itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '찜 항목 삭제 (항목 ID)' })
  @ApiParam({ name: 'itemId', description: '찜 항목 ID (UUID)' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 404, description: '항목을 찾을 수 없음' })
  async remove(
    @Request() req,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<void> {
    return this.wishlistService.remove(req.user.id, itemId);
  }

  @Delete('product/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '찜 항목 삭제 (상품 ID)' })
  @ApiParam({ name: 'productId', description: '상품 ID (UUID)' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async removeByProductId(
    @Request() req,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<void> {
    return this.wishlistService.removeByProductId(req.user.id, productId);
  }
}
