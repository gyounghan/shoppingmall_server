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
  Headers,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  BadRequestException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CartService } from './cart.service';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { MergeCartDto } from './dto/merge-cart.dto';
import { CartItemResponseDto } from './dto/cart-item-response.dto';
import { CartOwner } from './repositories/cart.repository';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ParseGuestTokenPipe } from '../common/pipes/parse-guest-token.pipe';

const guestTokenPipe = new ParseGuestTokenPipe();

@Controller('cart')
@UseGuards(OptionalJwtAuthGuard)
@Throttle({ default: { ttl: 60000, limit: 30 } })
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addItem(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
    @Body() createCartItemDto: CreateCartItemDto,
  ): Promise<CartItemResponseDto> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.cartService.addItem(owner, createCartItemDto);
  }

  @Get()
  async findAll(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
  ): Promise<CartItemResponseDto[]> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.cartService.findAll(owner);
  }

  @Patch(':itemId')
  async update(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ): Promise<CartItemResponseDto> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.cartService.update(owner, itemId, updateCartItemDto);
  }

  @Delete(':itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<void> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.cartService.remove(owner, itemId);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async clear(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
  ): Promise<void> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.cartService.clear(owner);
  }

  @Post('merge')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async merge(
    @Request() req,
    @Body() mergeCartDto: MergeCartDto,
  ): Promise<CartItemResponseDto[]> {
    return this.cartService.merge(req.user.id, mergeCartDto.guestToken);
  }

  private resolveOwner(user: any, guestToken: string): CartOwner {
    if (user?.id) {
      return { userId: user.id };
    }
    const validated = guestTokenPipe.transform(guestToken);
    if (validated) {
      return { guestToken: validated };
    }
    throw new BadRequestException(
      '인증 토큰 또는 X-Guest-Token 헤더가 필요합니다.',
    );
  }
}
