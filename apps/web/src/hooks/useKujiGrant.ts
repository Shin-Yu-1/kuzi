import { useCallback, useState } from 'react';

import { consumeGrant } from '../api/kuji';

const KUJI_GRANT_STORAGE_KEY = 'kuzi:grant';
const PAYMENT_FLASH_KEY = 'kuzi:paymentFlashMessage';

export type KujiGrantState = {
  kujiGrantToken: string;
  remainingCount: number;
};

const kujiGrantStorage = {
  get(): KujiGrantState | null {
    const raw = sessionStorage.getItem(KUJI_GRANT_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<KujiGrantState>;
      if (
        typeof parsed.kujiGrantToken === 'string' &&
        parsed.kujiGrantToken &&
        typeof parsed.remainingCount === 'number' &&
        Number.isFinite(parsed.remainingCount) &&
        parsed.remainingCount > 0
      ) {
        return {
          kujiGrantToken: parsed.kujiGrantToken,
          remainingCount: Math.floor(parsed.remainingCount),
        };
      }
    } catch {
      // Legacy fallback below.
    }

    if (raw) {
      return {
        kujiGrantToken: raw,
        remainingCount: 1,
      };
    }

    return null;
  },
  set(grant: KujiGrantState) {
    sessionStorage.setItem(KUJI_GRANT_STORAGE_KEY, JSON.stringify(grant));
  },
  clear() {
    sessionStorage.removeItem(KUJI_GRANT_STORAGE_KEY);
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
  const [grant, setGrantState] = useState<KujiGrantState | null>(() => kujiGrantStorage.get());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setGrant = useCallback((nextGrant: KujiGrantState | null) => {
    if (nextGrant && nextGrant.remainingCount > 0) {
      const normalizedGrant = {
        kujiGrantToken: nextGrant.kujiGrantToken,
        remainingCount: Math.floor(nextGrant.remainingCount),
      } satisfies KujiGrantState;

      kujiGrantStorage.set(normalizedGrant);
      setGrantState(normalizedGrant);
      return;
    }

    kujiGrantStorage.clear();
    setGrantState(null);
  }, []);

  const setGrantToken = useCallback((token: string | null) => {
    if (!token) {
      setGrant(null);
      return;
    }

    setGrant({ kujiGrantToken: token, remainingCount: 1 });
  }, [setGrant]);

  const consumeStoredGrant = useCallback(async () => {
    const currentGrant = kujiGrantStorage.get();
    if (!currentGrant) {
      const err = new Error('유효한 쿠지 이용 권한이 없습니다.');
      setError(err.message);
      throw err;
    }

    setIsLoading(true);
    setError(null);

    try {
      await consumeGrant(currentGrant.kujiGrantToken);

      const nextRemaining = currentGrant.remainingCount - 1;
      if (nextRemaining > 0) {
        const nextGrant = {
          kujiGrantToken: currentGrant.kujiGrantToken,
          remainingCount: nextRemaining,
        } satisfies KujiGrantState;
        kujiGrantStorage.set(nextGrant);
        setGrantState(nextGrant);
      } else {
        kujiGrantStorage.clear();
        setGrantState(null);
      }

      return { ok: true as const };
    } catch (error) {
      kujiGrantStorage.clear();
      setGrantState(null);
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
    grant,
    grantToken: grant?.kujiGrantToken ?? null,
    setGrant,
    setGrantToken,
    consumeGrant: consumeStoredGrant,
    canPlay: Boolean(grant && grant.remainingCount > 0),
    isLoading,
    error,
    setPaymentFlash,
    consumePaymentFlash,
  };
};
