import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  UseGuards,
  Request,
  Headers,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { WishlistService } from './wishlist.service';
import { WishlistItemResponseDto } from './dto/wishlist-item-response.dto';
import { MergeWishlistDto } from './dto/merge-wishlist.dto';
import { WishlistOwner } from './repositories/wishlist.repository';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ParseGuestTokenPipe } from '../common/pipes/parse-guest-token.pipe';

const guestTokenPipe = new ParseGuestTokenPipe();

@Controller('wishlist')
@UseGuards(OptionalJwtAuthGuard)
@Throttle({ default: { ttl: 60000, limit: 30 } })
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async addItem(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
    @Body('productId', ParseUUIDPipe) productId: string,
  ): Promise<WishlistItemResponseDto> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.wishlistService.addItem(owner, productId);
  }

  @Get()
  async findAll(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
  ): Promise<WishlistItemResponseDto[]> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.wishlistService.findAll(owner);
  }

  @Delete(':itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<void> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.wishlistService.remove(owner, itemId);
  }

  @Delete('product/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeByProductId(
    @Request() req,
    @Headers('x-guest-token') guestToken: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<void> {
    const owner = this.resolveOwner(req.user, guestToken);
    return this.wishlistService.removeByProductId(owner, productId);
  }

  @Post('merge')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async merge(
    @Request() req,
    @Body() mergeWishlistDto: MergeWishlistDto,
  ): Promise<WishlistItemResponseDto[]> {
    return this.wishlistService.merge(req.user.id, mergeWishlistDto.guestToken);
  }

  private resolveOwner(user: any, guestToken: string): WishlistOwner {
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
