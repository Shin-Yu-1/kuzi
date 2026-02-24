import { useCallback, useRef, useState } from 'react';

import { buildPaymentRedirectUrls } from '../api/payments';
import { useTossPaymentWidget } from './useTossPaymentWidget';

type Options = {
  containerId: string;
  amount: number;
  enabled: boolean;
};

type RequestArgs = {
  orderId: string;
  orderName: string;
  qty: number;
};

const appendParams = (url: string, params: Record<string, string>) => {
  const next = new URL(url, window.location.origin);
  for (const [key, value] of Object.entries(params)) {
    next.searchParams.set(key, value);
  }
  return next.toString();
};

export const useTossPaymentRequest = ({ containerId, amount, enabled }: Options) => {
  const widget = useTossPaymentWidget({ containerId, amount, enabled });
  const { requestPayment: requestWidgetPayment, isReady, error } = widget;
  const inFlightRef = useRef(false);
  const [isRequesting, setIsRequesting] = useState(false);

  const requestPayment = useCallback(
    async ({ orderId, orderName, qty }: RequestArgs) => {
      if (inFlightRef.current) {
        throw new Error('이미 결제 진행중입니다. 잠시만 기다려주세요.');
      }

      inFlightRef.current = true;
      setIsRequesting(true);
      const { successUrl, failUrl } = buildPaymentRedirectUrls();

      try {
        await requestWidgetPayment({
          orderId,
          orderName,
          successUrl: appendParams(successUrl, { qty: String(qty) }),
          failUrl: appendParams(failUrl, { qty: String(qty) }),
          customerName: 'KUZI 사용자',
        });
      } finally {
        // success 시에는 페이지 이동으로 언마운트되지만, 실패/취소 시 재시도 가능하도록 해제
        inFlightRef.current = false;
        setIsRequesting(false);
      }
    },
    [requestWidgetPayment],
  );

  return {
    requestPayment,
    isReady,
    isRequesting,
    error,
  };
};
