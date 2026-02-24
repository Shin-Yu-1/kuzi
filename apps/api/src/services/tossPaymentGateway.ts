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
  code?: string;
  message?: string;
};

export class TossPaymentGatewayError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'TossPaymentGatewayError';
  }
}

const normalizeEnvValue = (value: string | undefined): string => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return '';
  }

  const wrappedInQuotes =
    (trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"));

  return wrappedInQuotes ? trimmed.slice(1, -1).trim() : trimmed;
};

const isSecretKeyPrefix = (value: string) => /^(test|live)_(gsk|sk)_/.test(value);
const isClientKeyPrefix = (value: string) => /^(test|live)_(gck|ck)_/.test(value);

export class TossPaymentGateway implements PaymentGateway {
  constructor(
    private readonly secretKey = normalizeEnvValue(process.env.TOSS_WIDGET_SECRET_KEY ?? process.env.TOSS_SECRET_KEY),
    private readonly apiBaseUrl = process.env.TOSS_API_BASE_URL ?? 'https://api.tosspayments.com/v1',
  ) {}

  async confirmPayment(input: TossConfirmRequest): Promise<ConfirmedPaymentResult> {
    if (!this.secretKey) {
      throw new TossPaymentGatewayError(
        'Toss 시크릿 키가 설정되지 않았습니다. TOSS_WIDGET_SECRET_KEY(권장) 또는 TOSS_SECRET_KEY를 확인해주세요.',
      );
    }

    if (isClientKeyPrefix(this.secretKey) || !isSecretKeyPrefix(this.secretKey)) {
      throw new TossPaymentGatewayError(
        'Toss 시크릿 키 형식이 올바르지 않습니다. 결제위젯 테스트용은 test_gsk_... (구버전 test_sk_...) 키를 사용해주세요.',
        'INVALID_TOSS_SECRET_KEY_FORMAT',
      );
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
      let code: string | undefined;
      try {
        const errorPayload = (await response.json()) as TossErrorResponse;
        if (errorPayload.code) {
          code = errorPayload.code;
        }
        if (errorPayload.message) {
          message = errorPayload.message;
        }
      } catch {
        // no-op
      }
      throw new TossPaymentGatewayError(message, code, response.status);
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
