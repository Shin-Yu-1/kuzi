import { useCallback, useEffect, useRef, useState } from 'react';

const TOSS_WIDGET_SCRIPT_URL = 'https://js.tosspayments.com/v1/payment-widget';

const normalizeEnvValue = (value?: string) => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return '';
  }

  const wrappedInQuotes =
    (trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"));

  return wrappedInQuotes ? trimmed.slice(1, -1).trim() : trimmed;
};

const isClientKeyPrefix = (value: string) => /^(test|live)_(gck|ck)_/.test(value);
const isSecretKeyPrefix = (value: string) => /^(test|live)_(gsk|sk)_/.test(value);

type InitArgs = {
  containerId: string;
  amount: number;
  enabled: boolean;
  customerKey?: string;
};

type RequestArgs = {
  orderId: string;
  orderName: string;
  successUrl: string;
  failUrl: string;
  customerName?: string;
  customerEmail?: string;
};

const loadScript = async () => {
  if (window.PaymentWidget) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${TOSS_WIDGET_SCRIPT_URL}"]`);

    if (existingScript) {
      if (window.PaymentWidget) {
        resolve();
        return;
      }
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('결제 위젯 스크립트를 불러오지 못했습니다.')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = TOSS_WIDGET_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('결제 위젯 스크립트를 불러오지 못했습니다.'));
    document.head.appendChild(script);
  });
};

const waitForWidgetRender = async (container: HTMLElement, timeoutMs = 5000) => {
  const hasRenderedChildren = () => container.childElementCount > 0;

  if (hasRenderedChildren()) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      observer.disconnect();
      reject(new Error('결제 UI 렌더링을 확인하지 못했습니다.'));
    }, timeoutMs);

    const observer = new MutationObserver(() => {
      if (!hasRenderedChildren()) {
        return;
      }

      observer.disconnect();
      window.clearTimeout(timeoutId);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });

    observer.observe(container, { childList: true, subtree: true });
  });
};

export const useTossPaymentWidget = ({ containerId, amount, enabled, customerKey = 'ANONYMOUS' }: InitArgs) => {
  const widgetRef = useRef<TossPaymentWidgetInstance | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      widgetRef.current = null;
      setIsReady(false);
      return;
    }

    let cancelled = false;

    const init = async () => {
      setIsReady(false);
      setError(null);

      const clientKey = normalizeEnvValue(import.meta.env.VITE_TOSS_WIDGET_CLIENT_KEY ?? import.meta.env.VITE_TOSS_CLIENT_KEY);
      if (!clientKey) {
        throw new Error(
          'Toss 결제위젯 클라이언트 키가 설정되지 않았습니다. VITE_TOSS_WIDGET_CLIENT_KEY(권장) 또는 VITE_TOSS_CLIENT_KEY를 확인해주세요.',
        );
      }

      if (isSecretKeyPrefix(clientKey) || !isClientKeyPrefix(clientKey)) {
        throw new Error(
          'Toss 클라이언트 키 형식이 올바르지 않습니다. 결제위젯 테스트용은 test_gck_... (구버전 test_ck_...) 키를 사용해주세요.',
        );
      }

      await loadScript();

      if (!window.PaymentWidget) {
        throw new Error('결제 위젯을 초기화하지 못했습니다.');
      }

      const container = document.getElementById(containerId);
      if (!container) {
        throw new Error('결제 위젯 컨테이너를 찾지 못했습니다.');
      }

      const widget = window.PaymentWidget(clientKey, customerKey);
      widgetRef.current = widget;
      container.innerHTML = '';
      widget.renderPaymentMethods(`#${containerId}`, amount);
      await waitForWidgetRender(container);

      if (!cancelled) {
        setIsReady(true);
      }
    };

    init().catch((error) => {
      if (cancelled) {
        return;
      }
      setError(error instanceof Error ? error.message : '결제 위젯 준비에 실패했습니다.');
      setIsReady(false);
    });

    return () => {
      cancelled = true;
    };
  }, [amount, containerId, customerKey, enabled]);

  const requestPayment = useCallback(async (args: RequestArgs) => {
    if (!widgetRef.current) {
      const err = new Error('결제 위젯이 아직 준비되지 않았습니다.');
      setError(err.message);
      throw err;
    }

    setError(null);
    await widgetRef.current.requestPayment(args);
  }, []);

  return {
    requestPayment,
    isReady,
    error,
  };
};
