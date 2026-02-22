import type { Grade, LastOne, Prize, ProductCatalogItem, Ticket } from '../contracts.js';

const ITEM_MAP: Record<Grade, string> = {
  A: '유키 미쿠 ~2026~ 피규어',
  B: '유키 미쿠 2026 빅 아크릴 스탠드',
  C: '유키 미쿠 2011 빅 아크릴 스탠드',
  D: '유키 미쿠 2012 빅 아크릴 스탠드',
  E: '유키 미쿠 2013 빅 아크릴 스탠드',
  F: '유키 미쿠 2014 빅 아크릴 스탠드',
  G: '유키 미쿠 2015 빅 아크릴 스탠드',
  H: '유키 미쿠 2016 빅 아크릴 스탠드',
  I: '유키 미쿠 2017 빅 아크릴 스탠드',
  J: '유키 미쿠 2018 빅 아크릴 스탠드',
  K: '유키 미쿠 2019 빅 아크릴 스탠드',
  L: '유키 미쿠 2020 빅 아크릴 스탠드',
  M: '유키 미쿠 2021 빅 아크릴 스탠드',
  N: '유키 미쿠 2022 빅 아크릴 스탠드',
  O: '유키 미쿠 2023 빅 아크릴 스탠드',
  P: '유키 미쿠 2024 빅 아크릴 스탠드',
  Q: '유키 미쿠 2025 빅 아크릴 스탠드',
  R: '유키미쿠 올스타즈 러버 참',
  S: '유키미쿠 올스타즈 클리어 포스터',
};

const LAST_ONE: LastOne = {
  grade: 'LAST',
  name: '유키미쿠 ~2026~ 피규어 라스트 원 Ver.',
  isLastOne: true,
};

const GRADE_COUNTS: Record<Grade, number> = {
  A: 2,
  B: 2,
  C: 1,
  D: 1,
  E: 1,
  F: 1,
  G: 1,
  H: 1,
  I: 1,
  J: 1,
  K: 1,
  L: 1,
  M: 1,
  N: 1,
  O: 1,
  P: 1,
  Q: 1,
  R: 25,
  S: 26,
};

export const PRODUCT_CATALOG: ProductCatalogItem[] = [
  { id: 1, grade: 'A', name: '유키 미쿠 ~2026~ 피규어', qty: 2, price: 129000, series: 'Figure', imageKey: 'figure-1' },
  { id: 2, grade: 'A', name: '유키 미쿠 ~2026~ 피규어 스페셜', qty: 2, price: 129000, series: 'Figure', imageKey: 'figure-2' },
  { id: 3, grade: 'B', name: '빅 아크릴 스탠드 2026', qty: 4, price: 29000, series: 'Acrylic Stand', imageKey: 'stand-1' },
  { id: 4, grade: 'C', name: '빅 아크릴 스탠드 2025', qty: 4, price: 29000, series: 'Acrylic Stand', imageKey: 'stand-2' },
  { id: 5, grade: 'D', name: '빅 아크릴 스탠드 2024', qty: 4, price: 29000, series: 'Acrylic Stand', imageKey: 'stand-3' },
  { id: 6, grade: 'R', name: '올스타즈 러버 참 5종', qty: 25, price: 14000, series: 'Keyring', imageKey: 'keyring-1' },
  { id: 7, grade: 'R', name: '올스타즈 러버 참 클래식', qty: 25, price: 14000, series: 'Keyring', imageKey: 'keyring-2' },
  { id: 8, grade: 'S', name: '클리어 포스터 스카이', qty: 26, price: 12000, series: 'Poster', imageKey: 'file-1' },
  { id: 9, grade: 'S', name: '클리어 포스터 스노우', qty: 26, price: 12000, series: 'Poster', imageKey: 'file-2' },
  { id: 10, grade: 'B', name: '빅 아크릴 스탠드 레트로', qty: 4, price: 29000, series: 'Acrylic Stand', imageKey: 'stand-4' },
  { id: 11, grade: 'B', name: '빅 아크릴 스탠드 파스텔', qty: 4, price: 29000, series: 'Acrylic Stand', imageKey: 'stand-5' },
  { id: 12, grade: 'R', name: '러버 참 스페셜 에디션', qty: 25, price: 14000, series: 'Keyring', imageKey: 'keyring-3' },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createMockLotteryState(): {
  tickets: Ticket[];
  lastOne: LastOne;
  prizeByTicket: Map<number, Prize>;
} {
  const gradePool: Grade[] = [];
  (Object.keys(GRADE_COUNTS) as Grade[]).forEach((g) => {
    for (let i = 0; i < GRADE_COUNTS[g]; i += 1) {
      gradePool.push(g);
    }
  });

  const shuffledGrades = shuffle(gradePool);
  const prizeByTicket = new Map<number, Prize>();
  const tickets: Ticket[] = shuffledGrades.map((grade, idx) => {
    const id = idx + 1;
    prizeByTicket.set(id, { grade, name: ITEM_MAP[grade] });
    return { id, opened: false };
  });

  return { tickets, lastOne: LAST_ONE, prizeByTicket };
}
