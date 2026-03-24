import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { envVariableKeys } from '../../common/env-variable-keys';
import { sha256, aesEncrypt, generateTimestamp } from './inicis-crypto.util';

export interface InicisApprovalParams {
  authToken: string;
  authUrl: string;
  timestamp: string;
  mid: string;
  orderNumber: string;
  price: number;
}

export interface InicisApprovalResult {
  resultCode: string;
  resultMsg: string;
  tid: string;
  payMethod: string;
  applDate: string;
  applTime: string;
  applNum?: string;
  cardNum?: string;
  cardName?: string;
  bankName?: string;
  buyerName?: string;
  buyerEmail?: string;
  MOID: string;
  TotPrice: string;
}

export interface InicisRefundParams {
  tid: string;
  msg: string;
  price: number;
  confirmPrice?: number;
}

export interface InicisRefundResult {
  resultCode: string;
  resultMsg: string;
}

@Injectable()
export class InicisService {
  private readonly logger = new Logger(InicisService.name);
  private readonly mid: string;
  private readonly signKey: string;
  private readonly apiKey: string;
  private readonly apiIv: string;

  private static readonly APPROVAL_URL = 'https://stdpay.inicis.com/api/payAuth';
  private static readonly REFUND_URL = 'https://iniapi.inicis.com/api/v1/refund';

  constructor(private readonly configService: ConfigService) {
    this.mid = this.configService.get<string>(envVariableKeys.inicisMid, 'INIpayTest');
    this.signKey = this.configService.get<string>(envVariableKeys.inicisSignKey, '');
    this.apiKey = this.configService.get<string>(envVariableKeys.inicisApiKey, '');
    this.apiIv = this.configService.get<string>(envVariableKeys.inicisApiIv, '');
  }

  /**
   * 프론트엔드 결제창 초기화용 서명 생성
   */
  generateSignature(oid: string, price: number, timestamp: string): string {
    const raw = `oid=${oid}&price=${price}&timestamp=${timestamp}`;
    return sha256(raw);
  }

  /**
   * mKey 생성 (signKey의 SHA-256 해시)
   */
  generateMKey(): string {
    return sha256(this.signKey);
  }

  getMid(): string {
    return this.mid;
  }

  /**
   * 서버-to-서버 승인 요청
   */
  async requestApproval(params: InicisApprovalParams): Promise<InicisApprovalResult> {
    const { authToken, authUrl, timestamp, mid, orderNumber, price } = params;

    const signature = sha256(
      `authToken=${authToken}&timestamp=${timestamp}&charset=UTF-8&format=JSON&mid=${mid}&price=${price}`,
    );

    const formData = new URLSearchParams({
      mid,
      authToken,
      timestamp,
      signature,
      charset: 'UTF-8',
      format: 'JSON',
      price: String(price),
      oid: orderNumber,
    });

    this.logger.log(`승인 요청 - oid: ${orderNumber}, price: ${price}`);

    const response = await axios.post(authUrl || InicisService.APPROVAL_URL, formData.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 30000,
    });

    const result = response.data as InicisApprovalResult;
    this.logger.log(`승인 결과 - code: ${result.resultCode}, msg: ${result.resultMsg}`);

    return result;
  }

  /**
   * TID 기반 취소/환불 API
   */
  async requestRefund(params: InicisRefundParams): Promise<InicisRefundResult> {
    const { tid, msg, price, confirmPrice } = params;
    const timestamp = generateTimestamp();

    const clientIp = '127.0.0.1';
    const hashData = sha256(`${this.apiKey}${timestamp}${tid}${clientIp}${msg}`);

    const data = aesEncrypt(
      JSON.stringify({
        tid,
        msg,
        price: String(price),
        confirmPrice: String(confirmPrice ?? 0),
      }),
      this.apiKey,
      this.apiIv,
    );

    const formData = new URLSearchParams({
      type: 'Refund',
      paymethod: 'Card',
      timestamp,
      clientIp,
      mid: this.mid,
      tid,
      msg,
      hashData,
      price: String(price),
      confirmPrice: String(confirmPrice ?? 0),
      data,
    });

    this.logger.log(`환불 요청 - tid: ${tid}, price: ${price}`);

    const response = await axios.post(InicisService.REFUND_URL, formData.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 30000,
    });

    const result = response.data as InicisRefundResult;
    this.logger.log(`환불 결과 - code: ${result.resultCode}, msg: ${result.resultMsg}`);

    return result;
  }

  /**
   * 웹훅 무결성 검증 (가상계좌 입금통보)
   */
  verifyWebhookSignature(
    mid: string,
    tid: string,
    amount: string,
    receivedSignature: string,
  ): boolean {
    const expected = sha256(`${mid}${tid}${amount}${this.signKey}`);
    return expected === receivedSignature;
  }
}
