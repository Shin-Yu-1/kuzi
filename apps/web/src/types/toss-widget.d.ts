declare global {
  type TossPaymentRequest = {
    orderId: string;
    orderName: string;
    successUrl: string;
    failUrl: string;
    customerEmail?: string;
    customerName?: string;
  };

  type TossPaymentWidgetInstance = {
    renderPaymentMethods: (selector: string, amount: number | { value: number }) => unknown;
    requestPayment: (options: TossPaymentRequest) => Promise<void> | void;
  };

  type TossPaymentWidgetFactory = (clientKey: string, customerKey: string) => TossPaymentWidgetInstance;

  interface Window {
    PaymentWidget?: TossPaymentWidgetFactory;
  }
}

export {};
