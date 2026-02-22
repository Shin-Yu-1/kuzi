import cors from 'cors';
import express from 'express';

import { DEV_USERS } from './data/users.js';
import { InMemoryUserRepository } from './repositories/userRepository.js';
import { createAuthRouter } from './routes/auth.js';
import { createKujiRouter } from './routes/kuji.js';
import { createMockApiRouter } from './routes/mockApi.js';
import { createPaymentsRouter } from './routes/payments.js';
import { AuthService } from './services/authService.js';
import { JwtService } from './services/jwt.js';
import { LotteryStore } from './services/lotteryStore.js';
import { PaymentStore } from './services/paymentStore.js';
import { TokenBlacklist } from './services/tokenBlacklist.js';
import { TossPaymentGateway, type PaymentGateway } from './services/tossPaymentGateway.js';

type AppDependencies = {
  paymentGateway?: PaymentGateway;
  now?: () => number;
};

export const createApp = (deps: AppDependencies = {}) => {
  const app = express();

  const lotteryStore = new LotteryStore();
  const paymentStore = new PaymentStore(deps.now);
  const paymentGateway = deps.paymentGateway ?? new TossPaymentGateway();
  const authService = new AuthService(
    new InMemoryUserRepository(DEV_USERS),
    new JwtService(),
    new TokenBlacklist(),
  );

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use('/auth', createAuthRouter(authService));
  app.use('/api', createMockApiRouter(lotteryStore));
  app.use('/payments', createPaymentsRouter(paymentStore, paymentGateway));
  app.use('/kuji', createKujiRouter(paymentStore));

  app.use((_req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  return app;
};
