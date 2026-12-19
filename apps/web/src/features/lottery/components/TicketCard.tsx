import './TicketCard.css';

import { useEffect, useRef } from 'react';

import Button from '../../../components/Button';
import type { Prize, Ticket } from '../../../types/types';
import { mountTicket } from './ticketAnimation';

export function TicketOpening({
  onOpen,
  onClose,
  opening,
  onReveal,
  prize,
}: {
  onOpen: () => Promise<Prize | undefined>;
  onClose: () => void;
  opening: boolean;
  onReveal: (result: Prize) => void;
  prize?: Prize;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLCanvasElement>(null);
  const animation = useRef<ReturnType<typeof mountTicket> | null>(null);
  const open = useRef(onOpen);
  const reveal = useRef(onReveal);
  useEffect(() => {
    const ticket = mountTicket(canvas.current!, flash.current!, open.current, reveal.current);
    animation.current = ticket;
    return () => ticket.dispose();
  }, []);
  return (
    <div className="ticket-opening">
      <canvas
        ref={canvas}
        width={2000}
        height={1520}
        className="tear-paper"
        aria-label="왼쪽 화살표를 잡고 오른쪽으로 당겨주세요"
      />
      <canvas ref={flash} className="tear-light" aria-hidden="true" />
      <p role="status">
        {prize
          ? prize.grade + '상 · ' + prize.name
          : opening
            ? '개봉 중…'
            : '왼쪽 화살표를 잡고 오른쪽으로 당겨주세요'}
      </p>
      <Button
        disabled={opening && !prize}
        onClick={() => (prize ? onClose() : animation.current?.open())}
      >
        {prize ? '확인' : '버튼으로 뜯기'}
      </Button>
    </div>
  );
}

const TicketCard = ({
  ticket,
  disabled,
  onSelect,
}: {
  ticket: Ticket;
  disabled: boolean;
  onSelect: (ticket: Ticket) => void;
}) => (
  <button
    type="button"
    className="ticket"
    disabled={disabled || ticket.opened}
    onClick={() => onSelect(ticket)}
  >
    <span className="ticket__base">
      <span className="result">
        <strong className="result__grade">
          {ticket.opened ? ticket.prize.grade + '상' : ticket.id + '번 쿠지'}
        </strong>
        <span className="result__name">{ticket.opened ? ticket.prize.name : '선택해서 뜯기'}</span>
      </span>
    </span>
  </button>
);
export default TicketCard;
