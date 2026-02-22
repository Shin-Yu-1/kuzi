import { useCallback, useState } from 'react';

import { confirmPayment, type ConfirmPaymentSuccess,KUJI_PRICE } from '../api/payments';

type ConfirmInput = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

const parseConfirmInput = (params: URLSearchParams): ConfirmInput => {
  const paymentKey = params.get('paymentKey') ?? '';
  const orderId = params.get('orderId') ?? '';
  const amount = Number(params.get('amount') ?? Number.NaN);

  if (!paymentKey || !orderId || !Number.isFinite(amount)) {
    throw new Error('결제 성공 응답값이 올바르지 않습니다.');
  }

  if (amount !== KUJI_PRICE) {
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
    setResult(null);

    try {
      const input = paramsOrInput instanceof URLSearchParams ? parseConfirmInput(paramsOrInput) : paramsOrInput;
      const confirmed = await confirmPayment(input);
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

  return {
    confirm,
    result,
    isLoading,
    error,
    isSuccess: result !== null,
    isFail: error !== null,
  };
};
