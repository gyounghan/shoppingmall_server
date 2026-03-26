import { IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConsultingRequestDto {
  @ApiProperty({ description: '상담 제목', example: '낚시 장비 추천 부탁드립니다', maxLength: 150 })
  @IsString()
  @MaxLength(150)
  title: string;

  @ApiProperty({ description: '상담 내용', example: '바다낚시 입문 장비를 추천해주세요.' })
  @IsString()
  content: string;
}
