import {
  sha256,
  aesEncrypt,
  generateTimestamp,
  generateMerchantUid,
  generateOrderNumber,
} from './inicis-crypto.util';

describe('inicis-crypto.util', () => {
  describe('sha256', () => {
    it('올바른 SHA-256 해시를 생성한다', () => {
      const hash = sha256('hello');
      expect(hash).toBe(
        '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
      );
    });

    it('빈 문자열도 해시할 수 있다', () => {
      const hash = sha256('');
      expect(hash).toBe(
        'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      );
    });

    it('동일 입력에 동일 해시를 반환한다', () => {
      expect(sha256('test')).toBe(sha256('test'));
    });
  });

  describe('aesEncrypt', () => {
    it('AES-128-CBC 암호화 결과가 base64 문자열이다', () => {
      // 16바이트 키와 IV
      const key = '1234567890123456';
      const iv = '1234567890123456';
      const result = aesEncrypt('hello world', key, iv);

      expect(typeof result).toBe('string');
      // base64 패턴 검증
      expect(result).toMatch(/^[A-Za-z0-9+/]+=*$/);
    });

    it('동일 입력에 동일 결과를 반환한다', () => {
      const key = '1234567890123456';
      const iv = '1234567890123456';
      expect(aesEncrypt('test', key, iv)).toBe(aesEncrypt('test', key, iv));
    });
  });

  describe('generateTimestamp', () => {
    it('yyyyMMddHHmmss 형식을 반환한다', () => {
      const date = new Date(2025, 0, 15, 14, 30, 45); // 2025-01-15 14:30:45
      const result = generateTimestamp(date);
      expect(result).toBe('20250115143045');
    });

    it('14자리 문자열이다', () => {
      const result = generateTimestamp();
      expect(result).toHaveLength(14);
    });

    it('월/일이 한 자리일 때 0으로 패딩한다', () => {
      const date = new Date(2025, 0, 5, 9, 5, 3); // 2025-01-05 09:05:03
      const result = generateTimestamp(date);
      expect(result).toBe('20250105090503');
    });
  });

  describe('generateMerchantUid', () => {
    it('MJ 접두사로 시작한다', () => {
      const uid = generateMerchantUid();
      expect(uid).toMatch(/^MJ/);
    });

    it('호출할 때마다 다른 값을 반환한다', () => {
      const uid1 = generateMerchantUid();
      const uid2 = generateMerchantUid();
      expect(uid1).not.toBe(uid2);
    });

    it('MJ + 14자리 타임스탬프 + 6자리 랜덤 = 22자리 이상', () => {
      const uid = generateMerchantUid();
      expect(uid.length).toBeGreaterThanOrEqual(22);
    });
  });

  describe('generateOrderNumber', () => {
    it('MJ 접두사로 시작한다', () => {
      const orderNumber = generateOrderNumber();
      expect(orderNumber).toMatch(/^MJ/);
    });

    it('MJ + 14자리 타임스탬프 + 6자리 숫자 = 22자리', () => {
      const orderNumber = generateOrderNumber();
      expect(orderNumber).toHaveLength(22);
    });

    it('숫자 랜덤 부분만 포함한다', () => {
      const orderNumber = generateOrderNumber();
      // MJ 이후는 모두 숫자
      const afterPrefix = orderNumber.substring(2);
      expect(afterPrefix).toMatch(/^\d+$/);
    });
  });
});
