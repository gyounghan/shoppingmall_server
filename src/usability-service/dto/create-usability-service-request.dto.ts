import { IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUsabilityServiceRequestDto {
  @ApiProperty({ description: '서비스 요청 제목', example: '릴 수리 요청', maxLength: 150 })
  @IsString()
  @MaxLength(150)
  title: string;

  @ApiProperty({ description: '서비스 요청 내용', example: '릴 핸들이 고장났습니다. 수리 가능할까요?' })
  @IsString()
  content: string;
}
