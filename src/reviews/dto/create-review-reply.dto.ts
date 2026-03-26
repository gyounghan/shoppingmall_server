import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewReplyDto {
  @ApiProperty({ description: '답글 내용', example: '소중한 리뷰 감사합니다.', minLength: 2, maxLength: 500 })
  @IsString()
  @MinLength(2)
  @MaxLength(500)
  content: string;
}
