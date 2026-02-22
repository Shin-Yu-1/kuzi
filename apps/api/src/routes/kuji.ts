import { Router } from 'express';

import type { PaymentStore } from '../services/paymentStore.js';

type ConsumeGrantBody = Partial<{
  kujiGrantToken: string;
}>;

export const createKujiRouter = (paymentStore: PaymentStore): Router => {
  const router = Router();

  router.post('/consume-grant', (req, res) => {
    const body = req.body as ConsumeGrantBody | undefined;
    const kujiGrantToken = typeof body?.kujiGrantToken === 'string' ? body.kujiGrantToken : '';

    if (!kujiGrantToken) {
      return res.status(400).json({ ok: false, message: '쿠지 이용 권한 토큰이 필요합니다.' });
    }

    const result = paymentStore.consumeGrant(kujiGrantToken);
    if (!result.ok) {
      return res.status(400).json(result);
    }

    return res.status(200).json({ ok: true });
  });

  return router;
};
