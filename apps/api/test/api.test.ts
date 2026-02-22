import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';

import type { Server } from 'node:http';
import { createApp } from '../src/app.js';
import type { PaymentGateway, TossConfirmRequest } from '../src/services/tossPaymentGateway.js';

type Json = Record<string, unknown>;

let server: Server;
let baseUrl = '';

class FakePaymentGateway implements PaymentGateway {
  async confirmPayment(input: TossConfirmRequest) {
    if (input.paymentKey === 'bad-status') {
      return {
        paymentKey: input.paymentKey,
        orderId: input.orderId,
        totalAmount: input.amount,
        status: 'ABORTED',
      };
    }

    return {
      paymentKey: input.paymentKey,
      orderId: input.orderId,
      totalAmount: input.amount,
      status: 'DONE',
    };
  }
}

const requestJson = async (path: string, init?: RequestInit) => {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const data = (await response.json()) as Json;
  return { response, data };
};

before(async () => {
  const app = createApp({
    paymentGateway: new FakePaymentGateway(),
  });
  server = app.listen(0);
  await new Promise<void>((resolve) => {
    server.once('listening', () => resolve());
  });
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
});

describe('payment APIs', () => {
  it('prepare returns server-generated order and fixed amount', async () => {
    const { response, data } = await requestJson('/payments/prepare', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    assert.equal(response.status, 200);
    assert.equal(typeof data.orderId, 'string');
    assert.equal(data.amount, 7300);
    assert.equal(typeof data.orderName, 'string');
  });

  it('confirm fails when amount mismatches fixed amount', async () => {
    const prepare = await requestJson('/payments/prepare', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const { response, data } = await requestJson('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({
        paymentKey: 'pay_1',
        orderId: prepare.data.orderId,
        amount: 1000,
      }),
    });

    assert.equal(response.status, 400);
    assert.deepEqual(data.ok, false);
    assert.equal(typeof data.message, 'string');
  });

  it('confirm blocks duplicate order processing', async () => {
    const prepare = await requestJson('/payments/prepare', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const first = await requestJson('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({
        paymentKey: 'pay_dupe',
        orderId: prepare.data.orderId,
        amount: 7300,
      }),
    });

    assert.equal(first.response.status, 200);
    assert.deepEqual(first.data.ok, true);
    assert.equal(typeof first.data.kujiGrantToken, 'string');

    const second = await requestJson('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({
        paymentKey: 'pay_dupe',
        orderId: prepare.data.orderId,
        amount: 7300,
      }),
    });

    assert.equal(second.response.status, 409);
    assert.deepEqual(second.data.ok, false);
    assert.equal(typeof second.data.message, 'string');
  });

  it('consume grant succeeds once and fails on second use', async () => {
    const prepare = await requestJson('/payments/prepare', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const confirm = await requestJson('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({
        paymentKey: 'pay_grant',
        orderId: prepare.data.orderId,
        amount: 7300,
      }),
    });

    const token = confirm.data.kujiGrantToken as string;
    assert.equal(typeof token, 'string');

    const firstConsume = await requestJson('/kuji/consume-grant', {
      method: 'POST',
      body: JSON.stringify({ kujiGrantToken: token }),
    });
    assert.equal(firstConsume.response.status, 200);
    assert.deepEqual(firstConsume.data, { ok: true });

    const secondConsume = await requestJson('/kuji/consume-grant', {
      method: 'POST',
      body: JSON.stringify({ kujiGrantToken: token }),
    });
    assert.equal(secondConsume.response.status, 400);
    assert.deepEqual(secondConsume.data.ok, false);
    assert.equal(typeof secondConsume.data.message, 'string');
  });
});

describe('auth APIs', () => {
  it('signup success returns accessToken and allows me', async () => {
    const signup = await requestJson('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ userId: 'new-user', password: 'pass1234' }),
    });

    assert.equal(signup.response.status, 201);
    assert.equal(typeof signup.data.accessToken, 'string');

    const token = signup.data.accessToken as string;
    const me = await requestJson('/auth/me', {
      headers: { authorization: `Bearer ${token}` },
    });

    assert.equal(me.response.status, 200);
    assert.deepEqual(me.data, { userId: 'new-user' });
  });

  it('signup duplicate user returns 409', async () => {
    const { response, data } = await requestJson('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ userId: 'demo', password: 'demo1234' }),
    });

    assert.equal(response.status, 409);
    assert.equal(typeof data.message, 'string');
  });

  it('login success returns accessToken', async () => {
    const { response, data } = await requestJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ userId: 'demo', password: 'demo1234' }),
    });

    assert.equal(response.status, 200);
    assert.equal(typeof data.accessToken, 'string');
    assert.ok((data.accessToken as string).split('.').length === 3);
  });

  it('me without token returns 401', async () => {
    const { response, data } = await requestJson('/auth/me', { method: 'GET', headers: {} });
    assert.equal(response.status, 401);
    assert.equal(typeof data.message, 'string');
  });

  it('valid token can call me and becomes invalid after logout', async () => {
    const login = await requestJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ userId: 'miku', password: 'snow2026' }),
    });
    const token = login.data.accessToken as string;

    const me = await requestJson('/auth/me', {
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(me.response.status, 200);
    assert.deepEqual(me.data, { userId: 'miku' });

    const logout = await requestJson('/auth/logout', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(logout.response.status, 200);
    assert.deepEqual(logout.data, { ok: true });

    const meAfterLogout = await requestJson('/auth/me', {
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(meAfterLogout.response.status, 401);
    assert.equal(typeof meAfterLogout.data.message, 'string');
  });
});

describe('mock contract APIs', () => {
  it('GET /api/products returns mock shape', async () => {
    const { response, data } = await requestJson('/api/products');
    assert.equal(response.status, 200);
    assert.equal(data.status, 200);
    assert.equal(typeof data.message, 'string');
    assert.ok(data.data && typeof data.data === 'object');
    assert.ok(Array.isArray((data.data as Json).products));
  });

  it('GET /api/lotteries returns mock shape', async () => {
    const { response, data } = await requestJson('/api/lotteries');
    assert.equal(response.status, 200);
    assert.equal(data.status, 200);
    assert.ok(data.data && typeof data.data === 'object');
    const payload = data.data as Json;
    assert.ok(Array.isArray(payload.tickets));
    assert.ok(payload.lastOne && typeof payload.lastOne === 'object');
  });

  it('POST /api/lotteries/:id/open returns success and conflict/not-found shapes like mock', async () => {
    const list = await requestJson('/api/lotteries');
    const tickets = ((list.data.data as Json).tickets ?? []) as Array<{ id: number }>;
    const ticketId = tickets[0]?.id;
    assert.equal(typeof ticketId, 'number');

    const opened = await requestJson(`/api/lotteries/${ticketId}/open`, { method: 'POST' });
    assert.equal(opened.response.status, 200);
    assert.equal(opened.data.status, 200);
    assert.equal(typeof opened.data.message, 'string');
    assert.ok(opened.data.data && typeof opened.data.data === 'object');

    const conflict = await requestJson(`/api/lotteries/${ticketId}/open`, { method: 'POST' });
    assert.equal(conflict.response.status, 200);
    assert.equal(conflict.data.status, 409);
    assert.equal(typeof conflict.data.message, 'string');

    const notFound = await requestJson('/api/lotteries/99999/open', { method: 'POST' });
    assert.equal(notFound.response.status, 200);
    assert.equal(notFound.data.status, 404);
    assert.equal(notFound.data.data, null);
  });
});
