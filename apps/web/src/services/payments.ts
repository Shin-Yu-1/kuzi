const KUJI_GRANT_TOKEN_KEY = 'kuzi:kujiGrantToken';
const PAYMENT_FLASH_KEY = 'kuzi:paymentFlashMessage';

export const KUJI_PRICE = 7300;

type PreparePaymentResponse = {
  orderId: string;
  amount: number;
  orderName: string;
};

type ConfirmPaymentRequest = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

type ConfirmPaymentSuccess = {
  ok: true;
  kujiGrantToken: string;
};

type ApiFailure = {
  ok?: false;
  message?: string;
};

type ConsumeGrantResponse = {
  ok: boolean;
  message?: string;
};

const getErrorMessage = async (response: Response, fallback: string) => {
  try {
    const payload = (await response.json()) as ApiFailure;
    return payload.message || fallback;
  } catch {
    return fallback;
  }
};

export const paymentFlash = {
  set(message: string) {
    localStorage.setItem(PAYMENT_FLASH_KEY, message);
  },
  consume(): string {
    const message = localStorage.getItem(PAYMENT_FLASH_KEY) ?? '';
    if (message) {
      localStorage.removeItem(PAYMENT_FLASH_KEY);
    }
    return message;
  },
};

export const kujiGrantStorage = {
  get(): string | null {
    return localStorage.getItem(KUJI_GRANT_TOKEN_KEY);
  },
  set(token: string) {
    localStorage.setItem(KUJI_GRANT_TOKEN_KEY, token);
  },
  clear() {
    localStorage.removeItem(KUJI_GRANT_TOKEN_KEY);
  },
};

export const buildPaymentRedirectUrls = () => {
  const baseUrl = import.meta.env.VITE_BASE_URL || window.location.origin;
  const successUrl = import.meta.env.VITE_SUCCESS_URL || `${baseUrl}/payments/success`;
  const failUrl = import.meta.env.VITE_FAIL_URL || `${baseUrl}/payments/fail`;

  return { baseUrl, successUrl, failUrl };
};

export const preparePayment = async (): Promise<PreparePaymentResponse> => {
  const response = await fetch('/payments/prepare', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, '결제 주문 생성에 실패했습니다.'));
  }

  const payload = (await response.json()) as PreparePaymentResponse;
  if (!payload.orderId || payload.amount !== KUJI_PRICE) {
    throw new Error('결제 주문 응답이 올바르지 않습니다.');
  }

  return payload;
};

export const confirmPayment = async (input: ConfirmPaymentRequest): Promise<ConfirmPaymentSuccess> => {
  const response = await fetch('/payments/confirm', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  const payload = (await response.json()) as ConfirmPaymentSuccess | ApiFailure;
  if (!response.ok || !('ok' in payload) || payload.ok !== true || !('kujiGrantToken' in payload)) {
    const message = 'message' in payload && typeof payload.message === 'string' ? payload.message : '결제 검증에 실패했습니다.';
    throw new Error(message);
  }

  return payload;
};

export const consumeKujiGrant = async (kujiGrantToken: string): Promise<void> => {
  const response = await fetch('/kuji/consume-grant', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ kujiGrantToken }),
  });

  const payload = (await response.json()) as ConsumeGrantResponse;
  if (!response.ok || !payload.ok) {
    throw new Error(payload.message || '쿠지 이용 권한 확인에 실패했습니다.');
  }
};
