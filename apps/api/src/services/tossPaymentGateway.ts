import { Buffer } from 'node:buffer';

export type TossConfirmRequest = {
  paymentKey: string;
  orderId: string;
  amount: number;
};

export type ConfirmedPaymentResult = {
  paymentKey: string;
  orderId: string;
  totalAmount: number;
  status: string;
};

export interface PaymentGateway {
  confirmPayment(input: TossConfirmRequest): Promise<ConfirmedPaymentResult>;
}

type TossConfirmSuccess = {
  paymentKey: string;
  orderId: string;
  totalAmount: number;
  status: string;
};

type TossErrorResponse = {
  message?: string;
};

export class TossPaymentGateway implements PaymentGateway {
  constructor(
    private readonly secretKey = process.env.TOSS_SECRET_KEY ?? '',
    private readonly apiBaseUrl = process.env.TOSS_API_BASE_URL ?? 'https://api.tosspayments.com/v1',
  ) {}

  async confirmPayment(input: TossConfirmRequest): Promise<ConfirmedPaymentResult> {
    if (!this.secretKey) {
      throw new Error('TOSS_SECRET_KEY 환경변수가 설정되지 않았습니다.');
    }

    const authValue = Buffer.from(`${this.secretKey}:`).toString('base64');
    const response = await fetch(`${this.apiBaseUrl}/payments/confirm`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authValue}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      let message = '결제 검증에 실패했습니다.';
      try {
        const errorPayload = (await response.json()) as TossErrorResponse;
        if (errorPayload.message) {
          message = errorPayload.message;
        }
      } catch {
        // no-op
      }
      throw new Error(message);
    }

    const payload = (await response.json()) as TossConfirmSuccess;
    return {
      paymentKey: payload.paymentKey,
      orderId: payload.orderId,
      totalAmount: payload.totalAmount,
      status: payload.status,
    };
  }
}
