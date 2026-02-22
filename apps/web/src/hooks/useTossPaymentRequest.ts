import { useCallback } from 'react';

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

  const requestPayment = useCallback(
    async ({ orderId, orderName, qty }: RequestArgs) => {
      const { successUrl, failUrl } = buildPaymentRedirectUrls();

      await requestWidgetPayment({
        orderId,
        orderName,
        successUrl: appendParams(successUrl, { qty: String(qty) }),
        failUrl: appendParams(failUrl, { qty: String(qty) }),
        customerName: 'KUZI 사용자',
      });
    },
    [requestWidgetPayment],
  );

  return {
    requestPayment,
    isReady,
    error,
  };
};
