import type { NextFunction, Request, Response } from 'express';

import type { AuthService } from '../services/authService.js';

export type AuthenticatedRequest = Request & {
  auth?: {
    userId: string;
    token: string;
  };
};

const extractBearerToken = (headerValue: string | undefined): string | null => {
  if (!headerValue) {
    return null;
  }

  const [scheme, token] = headerValue.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return null;
  }

  return token;
};

export const createAuthMiddleware = (authService: AuthService) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const token = extractBearerToken(req.header('authorization'));
    if (!token) {
      return res.status(401).json({ message: '인증 토큰이 필요합니다.' });
    }

    try {
      const payload = authService.verifyAccessToken(token);
      req.auth = { userId: payload.sub, token };
      return next();
    } catch (error) {
      const message = error instanceof Error ? error.message : '인증에 실패했습니다.';
      return res.status(401).json({ message });
    }
  };
};
