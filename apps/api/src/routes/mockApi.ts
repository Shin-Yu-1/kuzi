import { Router } from 'express';

import type { ApiResponse, LotteryResponse, OpenedTicket, ProductCatalogResponse } from '../contracts.js';
import { PRODUCT_CATALOG } from '../data/mockData.js';
import type { LotteryStore } from '../services/lotteryStore.js';

export const createMockApiRouter = (lotteryStore: LotteryStore): Router => {
  const router = Router();

  router.get('/lotteries', (_req, res) => {
    const { tickets, lastOne } = lotteryStore.getTickets();

    return res.status(200).json({
      status: 200,
      message: '응답 성공',
      data: { tickets, lastOne },
    } satisfies ApiResponse<LotteryResponse | null>);
  });

  router.get('/products', (_req, res) => {
    return res.status(200).json({
      status: 200,
      message: '상품 목록 조회 성공',
      data: { products: PRODUCT_CATALOG },
    } satisfies ApiResponse<ProductCatalogResponse>);
  });

  router.post('/lotteries/:ticketId/open', (req, res) => {
    const ticketId = Number(req.params.ticketId);
    const result = lotteryStore.openTicket(ticketId);

    if (result.kind === 'not_found') {
      return res.status(200).json({
        status: 404,
        message: '해당 복권을 찾을 수 없습니다.',
        data: null,
      } satisfies ApiResponse<OpenedTicket | null>);
    }

    if (result.kind === 'already_opened') {
      return res.status(200).json({
        status: 409,
        message: '이미 개봉한 복권입니다.',
        data: result.ticket,
      } satisfies ApiResponse<OpenedTicket>);
    }

    return res.status(200).json({
      status: 200,
      message: '복권 개봉 성공',
      data: result.ticket,
    } satisfies ApiResponse<OpenedTicket>);
  });

  return router;
};
