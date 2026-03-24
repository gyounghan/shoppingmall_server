import { IsUUID } from 'class-validator';

export class MergeWishlistDto {
  @IsUUID()
  guestToken: string;
}
