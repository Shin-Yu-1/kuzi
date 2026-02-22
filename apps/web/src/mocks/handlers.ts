import { http, HttpResponse } from 'msw';

import type { ApiResponse, LotteryResponse, OpenedTicket, ProductCatalogResponse } from '../types/types';
import { createMock, PRODUCT_CATALOG } from './data';

const { tickets, lastOne, prizeByTicket } = createMock();

export const handlers = [
  http.get('/api/lotteries', async () => {
    return HttpResponse.json<ApiResponse<LotteryResponse | null>>(
      { status: 200, message: '응답 성공', data: { tickets, lastOne } },
      { status: 200 },
    );
  }),

  http.get('/api/products', async () => {
    return HttpResponse.json<ApiResponse<ProductCatalogResponse>>(
      {
        status: 200,
        message: '상품 목록 조회 성공',
        data: {
          products: PRODUCT_CATALOG,
        },
      },
      {
        status: 200,
      },
    );
  }),

  http.post('/api/lotteries/:ticketId/open', async ({ params }) => {
    const ticketId = Number(params.ticketId);
    const ticketIndex = tickets.findIndex((item) => item.id === ticketId);

    if (ticketIndex < 0) {
      return HttpResponse.json<ApiResponse<OpenedTicket | null>>(
        {
          status: 404,
          message: '해당 복권을 찾을 수 없습니다.',
          data: null,
        },
        {
          status: 200,
        },
      );
    }

    const ticket = tickets[ticketIndex];
    const prize = prizeByTicket.get(ticket.id)!;

    if (ticket.opened) {
      return HttpResponse.json<ApiResponse<OpenedTicket>>(
        {
          status: 409,
          message: '이미 개봉한 복권입니다.',
          data: {
            id: ticket.id,
            opened: true,
            prize,
          },
        },
        {
          status: 200,
        },
      );
    }

    const openedTicket: OpenedTicket = {
      id: ticket.id,
      opened: true,
      prize,
    };
    tickets[ticketIndex] = openedTicket;

    return HttpResponse.json<ApiResponse<OpenedTicket>>(
      {
        status: 200,
        message: '복권 개봉 성공',
        data: openedTicket,
      },
      {
        status: 200,
      },
    );
  }),
];
