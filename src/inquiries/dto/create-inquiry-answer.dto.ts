import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInquiryAnswerDto {
  @ApiProperty({ description: '답변 내용', example: '안녕하세요. 배송은 평균 2~3일 소요됩니다.', minLength: 2, maxLength: 2000 })
  @IsString()
  @MinLength(2)
  @MaxLength(2000)
  content: string;
}
