# Mock API Contract (SoT)

Source files (single truth for existing `/api/*` endpoints):
- `apps/web/src/mocks/handlers.ts`
- `apps/web/src/mocks/data.ts`
- `apps/web/src/types/types.ts`

## Endpoint Table

| Method | Path | Request | HTTP Status | Response JSON Shape | Error Cases |
|---|---|---|---:|---|---|
| GET | `/api/lotteries` | none | 200 | `{ status: 200, message: string, data: { tickets: Ticket[], lastOne: LastOne } }` | 없음 |
| GET | `/api/products` | none | 200 | `{ status: 200, message: string, data: { products: ProductCatalogItem[] } }` | 없음 |
| POST | `/api/lotteries/:ticketId/open` | `params.ticketId: number-like string` | 200 | 성공: `{ status: 200, message: string, data: OpenedTicket }` | 없는 티켓: body `status=404, data=null`, 이미 개봉: body `status=409, data=OpenedTicket` (HTTP status는 모두 200) |

## Shapes

- `ApiResponse<T>`
  - `status: number`
  - `message: string`
  - `data: T | null`
- `Ticket`
  - 닫힘: `{ id: number, opened: false }`
  - 열림: `{ id: number, opened: true, prize: { grade: Grade, name: string } }`
- `LastOne`
  - `{ grade: 'LAST', name: string, isLastOne: true }`
- `ProductCatalogItem`
  - `{ id, grade, name, qty, price, series, imageKey }`

## Auth (new, not in mock)

The following endpoints are intentionally added outside mock SoT:
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
