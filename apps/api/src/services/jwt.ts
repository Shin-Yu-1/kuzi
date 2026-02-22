import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export type JwtPayload = {
  sub: string;
  iat: number;
  exp: number;
  jti: string;
};

const DEFAULT_SECRET = 'dev-kuzi-secret';
const DEFAULT_TTL_SECONDS = 60 * 15;

const base64UrlEncode = (input: Buffer | string): string => {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

const base64UrlDecode = (input: string): Buffer => {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  return Buffer.from(padded, 'base64');
};

const signHmacSha256 = (data: string, secret: string): string => {
  return base64UrlEncode(createHmac('sha256', secret).update(data).digest());
};

export class JwtService {
  constructor(
    private readonly secret = process.env.JWT_SECRET || DEFAULT_SECRET,
    private readonly ttlSeconds = DEFAULT_TTL_SECONDS,
  ) {}

  sign(userId: string): string {
    const now = Math.floor(Date.now() / 1000);
    const payload: JwtPayload = {
      sub: userId,
      iat: now,
      exp: now + this.ttlSeconds,
      jti: randomUUID(),
    };

    const header = { alg: 'HS256', typ: 'JWT' } as const;
    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));
    const signature = signHmacSha256(`${encodedHeader}.${encodedPayload}`, this.secret);
    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  verify(token: string): JwtPayload {
    const [encodedHeader, encodedPayload, signature] = token.split('.');
    if (!encodedHeader || !encodedPayload || !signature) {
      throw new Error('INVALID_TOKEN');
    }

    const expected = signHmacSha256(`${encodedHeader}.${encodedPayload}`, this.secret);
    const actualBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expected);
    if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
      throw new Error('INVALID_TOKEN');
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString('utf8')) as Partial<JwtPayload>;
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.iat !== 'number' ||
      typeof payload.exp !== 'number' ||
      typeof payload.jti !== 'string'
    ) {
      throw new Error('INVALID_TOKEN');
    }

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp <= now) {
      throw new Error('TOKEN_EXPIRED');
    }

    return payload as JwtPayload;
  }
}
