import type { ComponentType } from 'react';

import LotteryPage from '../page/LotteryPage';
import MainPage from '../page/MainPage';
import ProductPage from '../page/ProductPage';
import ProfileEditPage from '../page/ProfileEditPage';
import SignUpPage from '../page/SignUpPage';
import WinnersPage from '../page/WinnersPage';

export type RoutePath = '/' | '/products' | '/signup' | '/profile/edit' | '/winners' | '/lottery';

export const NAV_ITEMS: Array<{ label: string; path: RoutePath }> = [
  { label: '메인', path: '/' },
  { label: '상품', path: '/products' },
  { label: '오늘의 복권', path: '/lottery' },
  { label: '회원가입', path: '/signup' },
  { label: '회원정보 수정', path: '/profile/edit' },
  { label: '당첨내역', path: '/winners' },
];

const VALID_PATHS = new Set(NAV_ITEMS.map((item) => item.path));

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
};
