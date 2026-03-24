import * as crypto from 'crypto';

/**
 * SHA-256 해시 생성
 */
export function sha256(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * AES-128-CBC 암호화 (KG이니시스 취소 API용)
 */
export function aesEncrypt(plainText: string, key: string, iv: string): string {
  const cipher = crypto.createCipheriv(
    'aes-128-cbc',
    Buffer.from(key, 'utf-8'),
    Buffer.from(iv, 'utf-8'),
  );
  let encrypted = cipher.update(plainText, 'utf-8', 'base64');
  encrypted += cipher.final('base64');
  return encrypted;
}

/**
 * 타임스탬프 생성 (yyyyMMddHHmmss)
 */
export function generateTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}` +
    `${pad(date.getMonth() + 1)}` +
    `${pad(date.getDate())}` +
    `${pad(date.getHours())}` +
    `${pad(date.getMinutes())}` +
    `${pad(date.getSeconds())}`
  );
}

/**
 * 가맹점 주문번호 생성 (MJ + yyyyMMddHHmmss + 6자리 암호학적 랜덤)
 */
export function generateMerchantUid(date: Date = new Date()): string {
  const timestamp = generateTimestamp(date);
  const random = crypto.randomBytes(4).toString('hex').substring(0, 6).toUpperCase();
  return `MJ${timestamp}${random}`;
}

/**
 * 주문번호 생성 (MJ + yyyyMMddHHmmss + 6자리 암호학적 랜덤 숫자)
 */
export function generateOrderNumber(date: Date = new Date()): string {
  const timestamp = generateTimestamp(date);
  const random = String(crypto.randomInt(1000000)).padStart(6, '0');
  return `MJ${timestamp}${random}`;
}
