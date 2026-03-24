import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { InicisService } from './inicis.service';
import { sha256 } from './inicis-crypto.util';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('InicisService', () => {
  let service: InicisService;

  const mockConfig = {
    INICIS_MID: 'INIpayTest',
    INICIS_SIGN_KEY: 'dGVzdC1zaWduLWtleS1mb3ItdW5pdC10ZXN0',
    INICIS_API_KEY: 'TestApiKey123456', // AES-128-CBC: 정확히 16바이트
    INICIS_API_IV: 'TestApiIv1234567', // AES-128-CBC: 정확히 16바이트
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InicisService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => mockConfig[key]),
          },
        },
      ],
    }).compile();

    service = module.get<InicisService>(InicisService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateSignature', () => {
    it('oid, price, timestamp로 SHA-256 서명을 생성한다', () => {
      const oid = 'MJ20250115143045123456';
      const price = 50000;
      const timestamp = '20250115143045';

      const result = service.generateSignature(oid, price, timestamp);
      const expected = sha256(`oid=${oid}&price=${price}&timestamp=${timestamp}`);

      expect(result).toBe(expected);
    });
  });

  describe('generateMKey', () => {
    it('signKey의 SHA-256 해시를 반환한다', () => {
      const result = service.generateMKey();
      const expected = sha256(mockConfig.INICIS_SIGN_KEY);

      expect(result).toBe(expected);
    });
  });

  describe('getMid', () => {
    it('설정된 MID를 반환한다', () => {
      expect(service.getMid()).toBe('INIpayTest');
    });
  });

  describe('requestApproval', () => {
    it('승인 API를 호출하고 결과를 반환한다', async () => {
      const mockResult = {
        resultCode: '0000',
        resultMsg: '성공',
        tid: 'StdpayISP_INIpayTest20250115143045123456',
        payMethod: 'Card',
        applDate: '20250115',
        applTime: '143045',
        applNum: '12345678',
        cardNum: '1234-****-****-5678',
        cardName: '신한카드',
        MOID: 'MJ20250115143045123456',
        TotPrice: '50000',
      };

      mockedAxios.post.mockResolvedValue({ data: mockResult });

      const result = await service.requestApproval({
        authToken: 'test-auth-token',
        authUrl: 'https://stdpay.inicis.com/api/payAuth',
        timestamp: '20250115143045',
        mid: 'INIpayTest',
        orderNumber: 'MJ20250115143045123456',
        price: 50000,
      });

      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      expect(result.resultCode).toBe('0000');
      expect(result.tid).toBe('StdpayISP_INIpayTest20250115143045123456');
    });

    it('승인 API 호출 실패 시 예외를 전파한다', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Network Error'));

      await expect(
        service.requestApproval({
          authToken: 'test-auth-token',
          authUrl: '',
          timestamp: '20250115143045',
          mid: 'INIpayTest',
          orderNumber: 'MJ20250115143045123456',
          price: 50000,
        }),
      ).rejects.toThrow('Network Error');
    });
  });

  describe('requestRefund', () => {
    it('환불 API를 호출하고 결과를 반환한다', async () => {
      const mockResult = {
        resultCode: '00',
        resultMsg: '성공',
      };

      mockedAxios.post.mockResolvedValue({ data: mockResult });

      const result = await service.requestRefund({
        tid: 'StdpayISP_INIpayTest20250115143045123456',
        msg: '고객 요청에 의한 환불',
        price: 50000,
      });

      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      expect(result.resultCode).toBe('00');
    });

    it('환불 API 호출 실패 시 예외를 전파한다', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Timeout'));

      await expect(
        service.requestRefund({
          tid: 'test-tid',
          msg: '환불',
          price: 10000,
        }),
      ).rejects.toThrow('Timeout');
    });
  });

  describe('verifyWebhookSignature', () => {
    it('올바른 서명이면 true를 반환한다', () => {
      const mid = 'INIpayTest';
      const tid = 'test-tid';
      const amount = '50000';
      const validSignature = sha256(`${mid}${tid}${amount}${mockConfig.INICIS_SIGN_KEY}`);

      expect(service.verifyWebhookSignature(mid, tid, amount, validSignature)).toBe(true);
    });

    it('잘못된 서명이면 false를 반환한다', () => {
      expect(
        service.verifyWebhookSignature('INIpayTest', 'test-tid', '50000', 'invalid-signature'),
      ).toBe(false);
    });
  });
});
