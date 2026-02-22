import { Router } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import type { AuthService } from '../services/authService.js';

export const createAuthRouter = (authService: AuthService): Router => {
  const router = Router();
  const requireAuth = createAuthMiddleware(authService);

  router.post('/login', (req, res) => {
    const body = req.body as Partial<{ userId: string; password: string }> | undefined;
    const userId = typeof body?.userId === 'string' ? body.userId : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    try {
      const accessToken = authService.login(userId, password);
      return res.status(200).json({ accessToken });
    } catch (error) {
      const message = error instanceof Error ? error.message : '로그인에 실패했습니다.';
      return res.status(401).json({ message });
    }
  });

  router.post('/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      authService.logout(req.auth!.token);
      return res.status(200).json({ ok: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : '로그아웃에 실패했습니다.';
      return res.status(401).json({ message });
    }
  });

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    return res.status(200).json({ userId: req.auth!.userId });
  });

  return router;
};
