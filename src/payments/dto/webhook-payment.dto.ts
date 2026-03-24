import { IsNotEmpty, IsString } from 'class-validator';

export class WebhookPaymentDto {
  @IsNotEmpty()
  @IsString()
  no_tid: string;

  @IsNotEmpty()
  @IsString()
  no_oid: string;

  @IsNotEmpty()
  @IsString()
  cd_bank: string;

  @IsNotEmpty()
  @IsString()
  nm_inputer: string;

  @IsNotEmpty()
  @IsString()
  amt_input: string;

  @IsNotEmpty()
  @IsString()
  dt_trans: string;

  @IsNotEmpty()
  @IsString()
  tm_trans: string;

  @IsString()
  cl_status: string;

  @IsString()
  cl_rltn: string;
}
