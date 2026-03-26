import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class ReorderFeaturedProductsDto {
  @ApiProperty({ description: '순서대로 정렬된 featured_product ID 배열' })
  @IsArray()
  @IsString({ each: true })
  ids: string[];
}
