import { useCallback, useState } from 'react';

import { preparePayment, type PreparePaymentResponse } from '../api/payments';

export const usePaymentPrepare = () => {
  const [data, setData] = useState<PreparePaymentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prepare = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await preparePayment({ qty: 1 });
      setData(result);
      return result;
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
