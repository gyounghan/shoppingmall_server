import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartItemResponseDto } from './dto/cart-item-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('장바구니')
@ApiBearerAuth()
@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '장바구니에 상품 추가' })
  @ApiResponse({ status: 201, description: '장바구니 추가 성공', type: CartItemResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async addItem(
    @Request() req,
    @Body() createCartItemDto: CreateCartItemDto,
  ): Promise<CartItemResponseDto> {
    return this.cartService.addItem(req.user.id, createCartItemDto);
  }

  @Get()
  @ApiOperation({ summary: '장바구니 목록 조회' })
  @ApiResponse({ status: 200, description: '장바구니 항목 목록', type: [CartItemResponseDto] })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async findAll(@Request() req): Promise<CartItemResponseDto[]> {
    return this.cartService.findAll(req.user.id);
  }

  @Patch(':itemId')
  @ApiOperation({ summary: '장바구니 항목 수량 변경' })
  @ApiParam({ name: 'itemId', description: '장바구니 항목 ID (UUID)' })
  @ApiResponse({ status: 200, description: '수량 변경 성공', type: CartItemResponseDto })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 404, description: '항목을 찾을 수 없음' })
  async update(
    @Request() req,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ): Promise<CartItemResponseDto> {
    return this.cartService.update(req.user.id, itemId, updateCartItemDto);
  }

  @Delete(':itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '장바구니 항목 삭제' })
  @ApiParam({ name: 'itemId', description: '장바구니 항목 ID (UUID)' })
  @ApiResponse({ status: 204, description: '삭제 성공' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  @ApiResponse({ status: 404, description: '항목을 찾을 수 없음' })
  async remove(
    @Request() req,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<void> {
    return this.cartService.remove(req.user.id, itemId);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '장바구니 비우기' })
  @ApiResponse({ status: 204, description: '장바구니 비우기 성공' })
  @ApiResponse({ status: 401, description: '인증 필요' })
  async clear(@Request() req): Promise<void> {
    return this.cartService.clear(req.user.id);
  }
}
