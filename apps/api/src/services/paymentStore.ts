import { randomUUID } from 'node:crypto';

export const KUJI_PAYMENT_AMOUNT = 7300;
export const KUJI_ORDER_NAME = 'KUZI 쿠지 1회권';

type OrderStatus = 'ready' | 'confirmed' | 'failed';

export type PaymentOrder = {
  amount: number;
  status: OrderStatus;
  createdAt: number;
};

export type ConfirmedPayment = {
  paymentKey: string;
  confirmedAt: number;
};

export type KujiGrant = {
  orderId: string;
  remaining: 1 | 0;
  expiresAt: number;
};

const ORDER_TTL_MS = 30 * 60 * 1000;
const CONFIRMED_ORDER_TTL_MS = 24 * 60 * 60 * 1000;
const GRANT_TTL_MS = 10 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 30 * 1000;

export class PaymentStore {
  readonly orders = new Map<string, PaymentOrder>();
  readonly confirmedPayments = new Map<string, ConfirmedPayment>();
  readonly grants = new Map<string, KujiGrant>();

  private lastCleanupAt = 0;

  constructor(private readonly now: () => number = () => Date.now()) {}

  createOrder() {
    this.cleanup();

    const orderId = `kuji_${randomUUID()}`;
    const createdAt = this.now();

    this.orders.set(orderId, {
      amount: KUJI_PAYMENT_AMOUNT,
      status: 'ready',
      createdAt,
    });

    return {
      orderId,
      amount: KUJI_PAYMENT_AMOUNT,
      orderName: KUJI_ORDER_NAME,
    };
  }

  getOrder(orderId: string): PaymentOrder | null {
    this.cleanup();
    return this.orders.get(orderId) ?? null;
  }

  hasConfirmedOrder(orderId: string): boolean {
    this.cleanup();
    return this.confirmedPayments.has(orderId);
  }

  markOrderFailed(orderId: string): void {
    this.cleanup();
    const order = this.orders.get(orderId);
    if (!order) {
      return;
    }

    this.orders.set(orderId, { ...order, status: 'failed' });
  }

  markOrderConfirmed(orderId: string, paymentKey: string): string {
    this.cleanup();
    const order = this.orders.get(orderId);
    if (!order) {
      throw new Error('주문 정보를 찾을 수 없습니다.');
    }

    const now = this.now();
    this.orders.set(orderId, { ...order, status: 'confirmed' });
    this.confirmedPayments.set(orderId, { paymentKey, confirmedAt: now });

    const kujiGrantToken = `kg_${randomUUID()}`;
    this.grants.set(kujiGrantToken, {
      orderId,
      remaining: 1,
      expiresAt: now + GRANT_TTL_MS,
    });

    return kujiGrantToken;
  }

  consumeGrant(kujiGrantToken: string): { ok: true } | { ok: false; message: string } {
    this.cleanup();

    const grant = this.grants.get(kujiGrantToken);
    if (!grant) {
      return { ok: false, message: '유효한 쿠지 이용 권한이 없습니다.' };
    }

    if (grant.expiresAt <= this.now()) {
      this.grants.delete(kujiGrantToken);
      return { ok: false, message: '쿠지 이용 권한이 만료되었습니다.' };
    }

    if (grant.remaining < 1) {
      return { ok: false, message: '이미 사용된 쿠지 이용 권한입니다.' };
    }

    this.grants.set(kujiGrantToken, { ...grant, remaining: 0 });
    return { ok: true };
  }

  private cleanup() {
    const now = this.now();
    if (now - this.lastCleanupAt < CLEANUP_INTERVAL_MS) {
      return;
    }

    this.lastCleanupAt = now;

    for (const [token, grant] of this.grants) {
      if (grant.expiresAt <= now || grant.remaining < 1) {
        this.grants.delete(token);
      }
    }

    for (const [orderId, order] of this.orders) {
      const ttl = order.status === 'confirmed' ? CONFIRMED_ORDER_TTL_MS : ORDER_TTL_MS;
      if (order.createdAt + ttl <= now) {
        this.orders.delete(orderId);
      }
    }

    for (const [orderId, confirmed] of this.confirmedPayments) {
      if (confirmed.confirmedAt + CONFIRMED_ORDER_TTL_MS <= now) {
        this.confirmedPayments.delete(orderId);
      }
    }
  }
}
