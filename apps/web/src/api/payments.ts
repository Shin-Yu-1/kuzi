import { apiRequest } from './client';

export const KUJI_PRICE = 7300;

export type PreparePaymentResponse = {
  orderId: string;
  amount: number;
  orderName: string;
};

export type ConfirmPaymentRequest = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

export type ConfirmPaymentSuccess = {
  ok: true;
  kujiGrantToken: string;
  qty?: number;
};

export const preparePayment = async ({ qty }: { qty: number }): Promise<PreparePaymentResponse> => {
  const payload = await apiRequest<PreparePaymentResponse>('/payments/prepare', {
    method: 'POST',
    body: { qty },
  });

  if (!payload.orderId || !payload.orderName || !Number.isFinite(payload.amount) || payload.amount < KUJI_PRICE) {
    throw new Error('결제 주문 응답이 올바르지 않습니다.');
  }

  return payload;
};

export const confirmPayment = async (input: ConfirmPaymentRequest): Promise<ConfirmPaymentSuccess> => {
  const payload = await apiRequest<ConfirmPaymentSuccess>('/payments/confirm', {
    method: 'POST',
    body: input,
  });

  if (!payload.ok || !payload.kujiGrantToken) {
    throw new Error('결제 검증 응답이 올바르지 않습니다.');
  }

  return payload;
};

export const buildPaymentRedirectUrls = () => {
  const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
  const successUrl = import.meta.env.VITE_SUCCESS_URL || `${baseUrl}/payments/success`;
  const failUrl = import.meta.env.VITE_FAIL_URL || `${baseUrl}/payments/fail`;

  return { baseUrl, successUrl, failUrl };
};
