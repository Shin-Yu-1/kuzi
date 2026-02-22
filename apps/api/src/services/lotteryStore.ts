import type { LastOne, OpenedTicket, Prize, Ticket } from '../contracts.js';
import { createMockLotteryState } from '../data/mockData.js';

export class LotteryStore {
  private readonly state = createMockLotteryState();

  getTickets(): { tickets: Ticket[]; lastOne: LastOne } {
    return {
      tickets: this.state.tickets,
      lastOne: this.state.lastOne,
    };
  }

  openTicket(ticketId: number):
    | { kind: 'not_found' }
    | { kind: 'already_opened'; ticket: OpenedTicket }
    | { kind: 'opened'; ticket: OpenedTicket } {
    const ticketIndex = this.state.tickets.findIndex((item) => item.id === ticketId);
    if (ticketIndex < 0) {
      return { kind: 'not_found' };
    }

    const ticket = this.state.tickets[ticketIndex];
    const prize = this.state.prizeByTicket.get(ticket.id) as Prize;

    if (ticket.opened) {
      return {
        kind: 'already_opened',
        ticket: {
          id: ticket.id,
          opened: true,
          prize,
        },
      };
    }

    const openedTicket: OpenedTicket = {
      id: ticket.id,
      opened: true,
      prize,
    };
    this.state.tickets[ticketIndex] = openedTicket;

    return { kind: 'opened', ticket: openedTicket };
  }
}
