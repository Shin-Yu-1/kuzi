# KUZI Lottery App

Vite + React + TypeScript 기반의 복권/굿즈 데모 서비스입니다.
MSW(mock service worker)로 API를 모킹하며, 로그인 상태에 따라 네비게이션과 화면 구성이 달라집니다.

## 주요 기능
- 복권 스크래치 UX: 카드 선택 시 확인 다이얼로그 후 스크래치 진행
- 상품 카탈로그: `/api/products` 기반 이미지 카드 렌더링
- 로그인 상태 UI 분기
  - 비로그인: `회원가입` 메뉴 노출, 헤더 CTA는 `로그인`
  - 로그인: `회원정보 수정` 메뉴 노출, 헤더 CTA는 계정 메뉴(회원정보 변경/로그아웃)
- 메인 Hero 미디어: Miku figure 이미지 3초 로테이션
- 접근성/기본 UX
  - 포커스 링 및 터치 타겟(44px+) 유지
  - `prefers-reduced-motion` 대응
  - 텍스트/이미지 드래그 비활성화(`input/textarea`는 선택 허용)

## 기술 스택
- React 19
- TypeScript
- Vite
- MSW
- lucide-react
- ESLint + Prettier
- OpenAI Codex (개발 보조)

## 실행 방법
```bash
pnpm install
pnpm run dev
```

브라우저: `http://localhost:5173`

## 스크립트
```bash
pnpm run dev         # 개발 서버
pnpm run build       # 타입체크 + 프로덕션 빌드
pnpm run preview     # 빌드 결과 미리보기
pnpm run lint        # ESLint 검사
pnpm run lint:fix    # ESLint 자동 수정
pnpm run format      # Prettier 포맷
pnpm run format:check
```

## 라우트
- `/` 메인
- `/products` 상품
- `/lottery` 복권
- `/winners` 당첨내역
- `/login` 로그인
- `/signup` 회원가입
- `/profile/edit` 회원정보 수정

인증 가드:
- 비로그인 + `/profile/edit` 접근 시 `/login`으로 이동
- 로그인 + `/login` 또는 `/signup` 접근 시 `/profile/edit`로 이동

## Mock API
MSW 핸들러: `src/mocks/handlers.ts`

- `GET /api/lotteries`
  - 복권 목록 + 라스트원 정보
- `POST /api/lotteries/:ticketId/open`
  - 복권 개봉 결과 반환(중복 개봉/없는 티켓 예외 포함)
- `GET /api/products`
  - 상품 카탈로그 목록 반환

Mock 데이터 소스:
- `src/mocks/data.ts`

## 프로젝트 구조 (요약)
```txt
src/
  assets/images/          # 상품/히어로 이미지
  components/             # Button/Input/Modal + layout primitives
  features/lottery/       # 복권 섹션/티켓 카드
  layout/                 # MainLayout
  mocks/                  # MSW data/handlers
  page/                   # 라우트 페이지
  router/                 # 경로/네비게이션 설정
  styles/                 # reset/tokens/base
```

## 디자인/개발 규칙
프로젝트 규칙은 `AGENTS.md`를 따릅니다.
핵심:
- 토큰 우선(`src/styles/tokens.css`)
- 컴포넌트/레이아웃 프리미티브 우선 재사용
- 변경 후 `lint`, `build` 검증

## Codex 사용 안내
- 이 프로젝트는 OpenAI Codex를 활용해 리스킨/컴포넌트 리팩터링/문서화 작업을 진행했습니다.
- 반복 작업(스타일 토큰 정리, 구조화, 문서 업데이트)은 Codex를 통해 빠르게 수행하고,
  최종 동작 검증은 `pnpm run lint`, `pnpm run build`로 확인합니다.

## Screenshot
<img width="2988" height="1724" alt="image" src="https://github.com/user-attachments/assets/cd86ffea-6e60-4dc3-b00f-0f3b63dd5c4a" />
<img width="2990" height="1724" alt="image" src="https://github.com/user-attachments/assets/8bfb1ebd-db4b-4d73-a5eb-7e5f75c23310" />

