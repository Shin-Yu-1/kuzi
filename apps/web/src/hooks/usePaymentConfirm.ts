import { useCallback, useState } from 'react';

import { confirmPayment, type ConfirmPaymentSuccess,KUJI_PRICE } from '../api/payments';

type ConfirmInput = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

const confirmInFlight = new Map<string, Promise<ConfirmPaymentSuccess>>();
const confirmCompleted = new Map<string, ConfirmPaymentSuccess>();

const buildConfirmKey = ({ paymentKey, orderId, amount }: ConfirmInput) => `${paymentKey}:${orderId}:${amount}`;

const parseConfirmInput = (params: URLSearchParams): ConfirmInput => {
  const paymentKey = params.get('paymentKey') ?? '';
  const orderId = params.get('orderId') ?? '';
  const amount = Number(params.get('amount') ?? Number.NaN);
  const qty = Number(params.get('qty') ?? '1');
  const normalizedQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;

  if (!paymentKey || !orderId || !Number.isFinite(amount)) {
    throw new Error('결제 성공 응답값이 올바르지 않습니다.');
  }

  if (amount <= 0 || amount % KUJI_PRICE !== 0) {
    throw new Error('결제 금액이 올바르지 않습니다.');
  }

  if (amount !== normalizedQty * KUJI_PRICE) {
    throw new Error('결제 금액이 올바르지 않습니다.');
  }

  return { paymentKey, orderId, amount };
};

export const usePaymentConfirm = () => {
  const [result, setResult] = useState<ConfirmPaymentSuccess | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = useCallback(async (paramsOrInput: URLSearchParams | ConfirmInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const input = paramsOrInput instanceof URLSearchParams ? parseConfirmInput(paramsOrInput) : paramsOrInput;
      const requestKey = buildConfirmKey(input);

      const cached = confirmCompleted.get(requestKey);
      if (cached) {
        setResult(cached);
        return cached;
      }

      const existingPromise = confirmInFlight.get(requestKey);
      if (existingPromise) {
        const confirmed = await existingPromise;
        setResult(confirmed);
        return confirmed;
      }

      setResult(null);

      const confirmPromise = confirmPayment(input)
        .then((confirmed) => {
          confirmCompleted.set(requestKey, confirmed);
          return confirmed;
        })
        .finally(() => {
          confirmInFlight.delete(requestKey);
        });

      confirmInFlight.set(requestKey, confirmPromise);

      const confirmed = await confirmPromise;
      setResult(confirmed);
      return confirmed;
    } catch (error) {
      const message = error instanceof Error ? error.message : '결제 검증에 실패했습니다.';
      setError(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const confirmFromQuery = useCallback(
    async (params: URLSearchParams) => {
      return confirm(params);
    },
    [confirm],
  );

  return {
    confirm,
    confirmFromQuery,
    result,
    isLoading,
    error,
    isSuccess: result !== null,
    isFail: error !== null,
  };
};
