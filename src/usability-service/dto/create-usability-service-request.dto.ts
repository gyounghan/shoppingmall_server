import { IsString, MaxLength } from 'class-validator';

export class CreateUsabilityServiceRequestDto {
  @IsString()
  @MaxLength(150)
  title: string;

  @IsString()
  @MaxLength(5000)
  content: string;
}
