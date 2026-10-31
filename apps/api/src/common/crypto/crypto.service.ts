import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'crypto';
import * as bcrypt from 'bcryptjs';

/** AES-256-GCM for PII, sha256 for lookups/keys, hmac for webhooks, bcrypt for passwords. */
@Injectable()
export class CryptoService {
  private readonly key: Buffer;

  constructor(config: ConfigService) {
    this.key = Buffer.from(config.getOrThrow<string>('ENCRYPTION_KEY'), 'hex');
    if (this.key.length !== 32) throw new Error('ENCRYPTION_KEY must be 32 bytes (64 hex chars)');
  }

  /** Output format: base64(iv):base64(tag):base64(ciphertext). */
  encrypt(plain: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv);
    const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    return [iv, cipher.getAuthTag(), enc].map((b) => b.toString('base64')).join(':');
  }

  decrypt(payload: string): string {
    const [iv, tag, enc] = payload.split(':').map((p) => Buffer.from(p, 'base64'));
    const decipher = createDecipheriv('aes-256-gcm', this.key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
  }

  sha256(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  /** Lookup hash for email/phone: lower-cased and trimmed. */
  lookupHash(value: string): string {
    return this.sha256(value.trim().toLowerCase());
  }

  hmac(secret: string, body: string): string {
    return createHmac('sha256', secret).update(body).digest('hex');
  }

  hashPassword(pw: string): Promise<string> {
    return bcrypt.hash(pw, 12);
  }

  verifyPassword(pw: string, hash: string): Promise<boolean> {
    return bcrypt.compare(pw, hash);
  }
}
