import { useCallback, useState } from 'react';

import { consumeGrant } from '../api/kuji';

const KUJI_GRANT_TOKEN_KEY = 'kuzi:kujiGrantToken';
const PAYMENT_FLASH_KEY = 'kuzi:paymentFlashMessage';

const kujiGrantStorage = {
  get() {
    return sessionStorage.getItem(KUJI_GRANT_TOKEN_KEY);
  },
  set(token: string) {
    sessionStorage.setItem(KUJI_GRANT_TOKEN_KEY, token);
  },
  clear() {
    sessionStorage.removeItem(KUJI_GRANT_TOKEN_KEY);
  },
};

const paymentFlashStorage = {
  set(message: string) {
    sessionStorage.setItem(PAYMENT_FLASH_KEY, message);
  },
  consume() {
    const message = sessionStorage.getItem(PAYMENT_FLASH_KEY) ?? '';
    if (message) {
      sessionStorage.removeItem(PAYMENT_FLASH_KEY);
    }
    return message;
  },
};

export const useKujiGrant = () => {
  const [grantToken, setGrantTokenState] = useState<string | null>(() => kujiGrantStorage.get());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setGrantToken = useCallback((token: string | null) => {
    if (token) {
      kujiGrantStorage.set(token);
      setGrantTokenState(token);
      return;
    }

    kujiGrantStorage.clear();
    setGrantTokenState(null);
  }, []);

  const consumeStoredGrant = useCallback(async () => {
    const token = kujiGrantStorage.get();
    if (!token) {
      const err = new Error('유효한 쿠지 이용 권한이 없습니다.');
      setError(err.message);
      throw err;
    }

    setIsLoading(true);
    setError(null);

    try {
      await consumeGrant(token);
      kujiGrantStorage.clear();
      setGrantTokenState(null);
      return { ok: true as const };
    } catch (error) {
      kujiGrantStorage.clear();
      setGrantTokenState(null);
      const message = error instanceof Error ? error.message : '쿠지 이용 권한 확인에 실패했습니다.';
      setError(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setPaymentFlash = useCallback((message: string) => {
    paymentFlashStorage.set(message);
  }, []);

  const consumePaymentFlash = useCallback(() => {
    return paymentFlashStorage.consume();
  }, []);

  return {
    grantToken,
    setGrantToken,
    consumeGrant: consumeStoredGrant,
    canPlay: Boolean(grantToken),
    isLoading,
    error,
    setPaymentFlash,
    consumePaymentFlash,
  };
};
