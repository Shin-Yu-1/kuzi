# KUZI Monorepo

온라인 쿠지(제일복권 스타일) 데모 프로젝트입니다.

- `apps/web`: 기존 React + Vite 프론트엔드 (MSW mock 포함)
- `apps/api`: mock 계약을 기반으로 구현한 실제 백엔드 API (Express + TypeScript)

## 폴더 구조

```txt
apps/
  api/        # Express API (JWT auth + mock contract endpoints)
  web/        # 기존 Vite/React 프론트

docs/
  api/
    mock-endpoints.md   # MSW에서 추출한 API 계약(SoT)
```

## 실행 방법 (Monorepo)

사전 조건: `pnpm` (워크스페이스 사용)

```bash
pnpm install
```

### web 실행
```bash
pnpm run dev:web
# 또는
pnpm --filter @kuzi/web dev
```

- 기본 URL: `http://localhost:5173`

### api 실행
```bash
pnpm run dev:api
# 또는
pnpm --filter kuzi_api dev
```

- 기본 URL: `http://localhost:3001`

### 둘 다 실행
```bash
pnpm run dev
```

## 빌드

```bash
pnpm run build:web
pnpm run build:api
# 또는 전체
pnpm run build
```

## 테스트 (API)

```bash
pnpm run test:api
# 또는
pnpm --filter kuzi_api test
```

## 테스트 결제 (Toss Payments 결제위젯)

- 결제 금액은 서버에서 고정 `7,300원`으로 검증합니다.
- 결제 성공 리다이렉트(`successUrl`) 이후에도 반드시 서버 `/payments/confirm` 검증이 성공해야 쿠지 1회 권한이 발급됩니다.
- 프론트는 `/payments/prepare`로 서버가 만든 `orderId`를 받은 뒤 결제를 시작합니다.

### 환경변수 (예시, `.env` 파일 생성하지 않음)

프론트(Vite)는 `VITE_` 접두사가 필요합니다. 아래 예시는 셸에서 직접 export 하는 방식입니다.

```bash
# 공통/리다이렉트 URL
export BASE_URL='http://localhost:5173'
export SUCCESS_URL='http://localhost:5173/payment/success'
export FAIL_URL='http://localhost:5173/payment/fail'

# 프론트 (Vite, 결제위젯 키)
export VITE_TOSS_WIDGET_CLIENT_KEY='test_gck_xxxxxxxxxxxxxxxxx'
# (레거시 호환) export VITE_TOSS_CLIENT_KEY='test_ck_xxxxxxxxxxxxxxxxx'
export VITE_BASE_URL="$BASE_URL"
export VITE_SUCCESS_URL="$SUCCESS_URL"
export VITE_FAIL_URL="$FAIL_URL"

# 백엔드 (결제위젯 시크릿 키)
export TOSS_WIDGET_SECRET_KEY='test_gsk_xxxxxxxxxxxxxxxxx'
# (레거시 호환) export TOSS_SECRET_KEY='test_sk_xxxxxxxxxxxxxxxxx'
```

필수 목록(요구사항 기준):
- `TOSS_CLIENT_KEY` (프론트에서는 `VITE_TOSS_WIDGET_CLIENT_KEY` 또는 `VITE_TOSS_CLIENT_KEY`로 주입)
- `TOSS_SECRET_KEY` (`TOSS_WIDGET_SECRET_KEY` 권장, `TOSS_SECRET_KEY` 레거시 지원)
- `BASE_URL`
- `SUCCESS_URL`
- `FAIL_URL`

### 실행 순서

```bash
pnpm run dev:api
pnpm run dev:web
```

테스트 결제 참고:
- 최신 결제위젯 테스트 키는 `test_gck`, `test_gsk` 형식을 사용하세요. (레거시 `test_ck`, `test_sk`도 코드에서 호환)
- 테스트 환경에서 간편결제 지원 범위는 Toss 문서 정책을 따릅니다.

## 인증 API (신규 추가)

MSW mock에는 인증 엔드포인트가 없어서, 아래 3개만 예외적으로 추가했습니다.

- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

### 예시 curl

```bash
# login
curl -s http://localhost:3001/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"userId":"demo","password":"demo1234"}'

# me (TOKEN 치환)
curl -s http://localhost:3001/auth/me \
  -H 'Authorization: Bearer TOKEN'

# logout (TOKEN 치환)
curl -s -X POST http://localhost:3001/auth/logout \
  -H 'Authorization: Bearer TOKEN'
```

## 환경변수 (예시)

`.env` 파일은 생성하지 않았습니다. 필요하면 셸 환경변수로 설정하세요.

```bash
export JWT_SECRET='replace-with-secure-secret'
export PORT=3001
export HOST='0.0.0.0'
```

- `JWT_SECRET` 미설정 시 개발용 기본값 사용
- JWT 만료시간(`exp`)은 15분으로 설정
- 로그아웃은 DB 없이 인메모리 블랙리스트로 무효화

## Mock API 계약(SoT)

기존 `/api/*` 엔드포인트의 단일 진실은 프론트 mock 파일입니다.

- `apps/web/src/mocks/handlers.ts`
- `apps/web/src/mocks/data.ts`
- `apps/web/src/types/types.ts`
- 문서화: `docs/api/mock-endpoints.md`

## 참고

- 프론트 기능/로직/화면은 유지하고, 구조를 `apps/web`로 이동했습니다.
- `apps/api`는 mock 계약과 동일한 response shape/status code를 반환하도록 구현했습니다.
