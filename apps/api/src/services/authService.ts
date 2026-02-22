import type { UserRepository } from '../repositories/userRepository.js';
import { JwtService, type JwtPayload } from './jwt.js';
import { TokenBlacklist } from './tokenBlacklist.js';

export class AuthError extends Error {
  constructor(message: string, public readonly statusCode = 401) {
    super(message);
  }
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwt: JwtService,
    private readonly blacklist: TokenBlacklist,
  ) {}

  login(userId: string, password: string): string {
    const user = this.users.findByUserId(userId);
    if (!user || user.password !== password) {
      throw new AuthError('아이디 또는 비밀번호가 올바르지 않습니다.');
    }
    return this.jwt.sign(user.userId);
  }

  signup(userId: string, password: string): string {
    const normalizedUserId = userId.trim();
    const normalizedPassword = password.trim();

    if (!normalizedUserId) {
      throw new AuthError('아이디를 입력해주세요.', 400);
    }

    if (!normalizedPassword) {
      throw new AuthError('비밀번호를 입력해주세요.', 400);
    }

    if (this.users.findByUserId(normalizedUserId)) {
      throw new AuthError('이미 사용 중인 아이디입니다.', 409);
    }

    this.users.create({ userId: normalizedUserId, password: normalizedPassword });
    return this.jwt.sign(normalizedUserId);
  }

  verifyAccessToken(token: string): JwtPayload {
    let payload: JwtPayload;
    try {
      payload = this.jwt.verify(token);
    } catch {
      throw new AuthError('유효하지 않은 토큰입니다.');
    }

    if (this.blacklist.has(payload.jti)) {
      throw new AuthError('로그아웃된 토큰입니다.');
    }

    return payload;
  }

  logout(token: string): void {
    const payload = this.verifyAccessToken(token);
    this.blacklist.add(payload.jti, payload.exp);
  }
}
