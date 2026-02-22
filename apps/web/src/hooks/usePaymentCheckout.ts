import { useCallback, useState } from 'react';

import { preparePayment, type PreparePaymentResponse } from '../api/payments';

export const usePaymentCheckout = () => {
  const [data, setData] = useState<PreparePaymentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prepare = useCallback(async (qty: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const prepared = await preparePayment({ qty });
      setData(prepared);
      return prepared;
    } catch (error) {
      const message = error instanceof Error ? error.message : '결제 주문 생성에 실패했습니다.';
      setError(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    prepare,
    data,
    isLoading,
    error,
  };
};
