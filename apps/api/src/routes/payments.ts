import { Router } from 'express';

import { KUJI_MAX_QTY, KUJI_MIN_QTY, type PaymentStore } from '../services/paymentStore.js';
import { TossPaymentGatewayError, type PaymentGateway } from '../services/tossPaymentGateway.js';

type PrepareRequestBody = Partial<{
  qty: number;
}>;

type ConfirmRequestBody = Partial<{
  paymentKey: string;
  orderId: string;
  amount: number;
}>;

export const createPaymentsRouter = (paymentStore: PaymentStore, paymentGateway: PaymentGateway): Router => {
  const router = Router();

  router.post('/prepare', (req, res) => {
    const body = req.body as PrepareRequestBody | undefined;
    const qty = typeof body?.qty === 'number' ? body.qty : Number.NaN;

    if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty < KUJI_MIN_QTY || qty > KUJI_MAX_QTY) {
      return res.status(400).json({ ok: false, message: '결제 수량이 올바르지 않습니다.' });
    }

    const order = paymentStore.createOrder(qty);
    return res.status(200).json(order);
  });

  router.post('/confirm', async (req, res) => {
    const body = req.body as ConfirmRequestBody | undefined;
    const paymentKey = typeof body?.paymentKey === 'string' ? body.paymentKey : '';
    const orderId = typeof body?.orderId === 'string' ? body.orderId : '';
    const amount = typeof body?.amount === 'number' ? body.amount : Number.NaN;

    if (!paymentKey || !orderId || !Number.isFinite(amount)) {
      return res.status(400).json({ ok: false, message: '결제 검증 요청값이 올바르지 않습니다.' });
    }

    const order = paymentStore.getOrder(orderId);
    if (!order) {
      return res.status(404).json({ ok: false, message: '결제 주문을 찾을 수 없습니다.' });
    }

    if (amount !== order.amount) {
      return res.status(400).json({ ok: false, message: '결제 금액이 올바르지 않습니다.' });
    }

    if (!Number.isFinite(order.amount) || order.amount <= 0) {
      return res.status(400).json({ ok: false, message: '주문 금액 검증에 실패했습니다.' });
    }

    if (paymentStore.hasConfirmedOrder(orderId) || order.status === 'confirmed') {
      return res.status(409).json({ ok: false, message: '이미 처리된 결제 주문입니다.' });
    }

    try {
      const confirmed = await paymentGateway.confirmPayment({ paymentKey, orderId, amount });

      if (confirmed.orderId !== orderId) {
        paymentStore.markOrderFailed(orderId);
        return res.status(400).json({ ok: false, message: '주문번호 검증에 실패했습니다.' });
      }

      if (confirmed.totalAmount !== order.amount) {
        paymentStore.markOrderFailed(orderId);
        return res.status(400).json({ ok: false, message: '결제 금액 검증에 실패했습니다.' });
      }

      if (confirmed.status !== 'DONE') {
        paymentStore.markOrderFailed(orderId);
        return res.status(400).json({ ok: false, message: `결제 상태가 완료가 아닙니다: ${confirmed.status}` });
      }

      const { kujiGrantToken, qty } = paymentStore.markOrderConfirmed(orderId, confirmed.paymentKey);
      return res.status(200).json({ ok: true, kujiGrantToken, qty });
    } catch (error) {
      paymentStore.markOrderFailed(orderId);
      const message = error instanceof Error ? error.message : '결제 승인 검증 중 오류가 발생했습니다.';
      const code = error instanceof TossPaymentGatewayError ? error.code : undefined;
      return res.status(400).json({ ok: false, message, ...(code ? { code } : {}) });
    }
  });

  return router;
};
