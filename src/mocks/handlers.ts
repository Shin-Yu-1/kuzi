import { http, HttpResponse } from 'msw';

import { createMock } from './data';

const { tickets, lastOne, prizeByTicket } = createMock();

export const handlers = [
  http.get('/api/lotteries', async () => {
    return HttpResponse.json({ tickets, lastOne }, { status: 200 });
  }),

  http.post('/api/lotteries/:ticketId/open', async ({ params }) => {
    const ticketId = Number(params.ticketId);
    const ticket = tickets.find((item) => item.id === ticketId);

    if (!ticket) {
      return HttpResponse.json({ message: '해당 복권을 찾을 수 없습니다.' }, { status: 404 });
    }

    if (ticket.opened) {
      return HttpResponse.json(
        { message: '이미 개봉한 복권입니다.', prize: prizeByTicket.get(ticket.id), ticketId },
        { status: 409 },
      );
    }

    ticket.opened = true;

    return HttpResponse.json({ prize: prizeByTicket.get(ticket.id), ticketId }, { status: 200 });
  }),
];
