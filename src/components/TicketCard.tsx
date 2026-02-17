import './TicketCard.css';

import type { Prize, Ticket } from '../types/types';

interface TicketCardProps {
  isOpening: boolean;
  onOpen: (ticket: Ticket) => void;
  ticket: Ticket;
  prize?: Prize;
}

const TicketCard = ({ isOpening, onOpen, ticket, prize }: TicketCardProps) => {
  return (
    <button
      disabled={ticket.opened || isOpening}
      onClick={() => {
        onOpen(ticket);
      }}
      type="button"
    >
      {ticket.opened
        ? `${ticket?.prize?.name || prize?.name} - 개봉 완료`
        : isOpening
          ? '개봉 중...'
          : '지금 뜯기'}
    </button>
  );
};

export default TicketCard;
