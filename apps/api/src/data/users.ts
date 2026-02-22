import type { AuthUser } from '../repositories/userRepository.js';

export const DEV_USERS: AuthUser[] = [
  { userId: 'demo', password: 'demo1234' },
  { userId: 'miku', password: 'snow2026' },
  { userId: 'admin', password: 'admin1234' },
];
