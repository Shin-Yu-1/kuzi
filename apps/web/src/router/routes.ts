import type { ComponentType } from 'react';

import LoginPage from '../page/LoginPage';
import LotteryPage from '../page/LotteryPage';
import MainPage from '../page/MainPage';
import PaymentCheckoutPage from '../page/PaymentCheckoutPage';
import PaymentFailPage from '../page/PaymentFailPage';
import PaymentSuccessPage from '../page/PaymentSuccessPage';
import ProductPage from '../page/ProductPage';
import ProfileEditPage from '../page/ProfileEditPage';
import SignUpPage from '../page/SignUpPage';
import WinnersPage from '../page/WinnersPage';

export type RoutePath =
  | '/'
  | '/products'
  | '/signup'
  | '/profile/edit'
  | '/winners'
  | '/lottery'
  | '/login'
  | '/payments/checkout'
  | '/payments/success'
  | '/payments/fail';

const CORE_NAV_ITEMS: Array<{ label: string; path: RoutePath }> = [
  { label: '메인', path: '/' },
  { label: '상품', path: '/products' },
  { label: '오늘의 복권', path: '/lottery' },
  { label: '당첨내역', path: '/winners' },
];

const SIGN_UP_NAV_ITEM = { label: '회원가입', path: '/signup' } as const;

const VALID_PATHS = new Set<RoutePath>([
  '/',
  '/products',
  '/lottery',
  '/signup',
  '/profile/edit',
  '/winners',
  '/login',
  '/payments/checkout',
  '/payments/success',
  '/payments/fail',
]);

export const getNavItems = (isLoggedIn: boolean): Array<{ label: string; path: RoutePath }> => {
  return isLoggedIn ? [...CORE_NAV_ITEMS] : [...CORE_NAV_ITEMS, SIGN_UP_NAV_ITEM];
};

export const normalizePath = (path: string): RoutePath => {
  if (VALID_PATHS.has(path as RoutePath)) {
    return path as RoutePath;
  }

  return '/';
};

export const ROUTE_COMPONENTS: Record<RoutePath, ComponentType> = {
  '/': MainPage,
  '/products': ProductPage,
  '/signup': SignUpPage,
  '/lottery': LotteryPage,
  '/profile/edit': ProfileEditPage,
  '/winners': WinnersPage,
  '/login': LoginPage,
  '/payments/checkout': PaymentCheckoutPage,
  '/payments/success': PaymentSuccessPage,
  '/payments/fail': PaymentFailPage,
};
