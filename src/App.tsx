import './styles/App.css';

import { useEffect, useMemo, useState } from 'react';

import TicketCard from './components/TicketCard';
import type { ApiResponse, LotteryResponse, Prize, Ticket } from './types/types';

const OPEN_ANIMATION_MS = 900;

export default function App() {
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [openingTicketId, setOpeningTicketId] = useState<number | null>(null);
  const [resultPrize, setResultPrize] = useState<Prize | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  const openedCount = useMemo(() => {
    return tickets.filter((ticket) => ticket.opened).length;
  }, [tickets]);

  const remainingCount = tickets.length - openedCount;

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/lotteries');
        if (!response.ok) {
          throw new Error('복권 목록을 불러오지 못했습니다.');
        }

        const payload = (await response.json()) as ApiResponse<LotteryResponse | null>;
        if (payload.status !== 200 || !payload.data) {
          throw new Error(payload.message || '복권 목록을 불러오지 못했습니다.');
        }

        setTickets(payload.data.tickets);
      } catch (error) {
        if (error instanceof Error) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('알 수 없는 오류가 발생했습니다.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchTickets().catch(() => {
      setErrorMessage('초기 데이터를 불러오지 못했습니다.');
      setIsLoading(false);
    });
  }, []);

  const openTicket = async (ticket: Ticket) => {
    setErrorMessage('');
    setOpeningTicketId(ticket.id);

    try {
      const response = await fetch(`/api/lotteries/${ticket.id}/open`, {
        method: 'POST',
      });
      const payload = (await response.json()) as ApiResponse<Ticket | null>;

      if (payload.status !== 200 || !payload.data) {
        throw new Error(payload.message);
      }

      const openedTicket = payload.data;

      setTimeout(() => {
        setTickets((previous) => {
          return previous.map((item) => {
            if (item.id === ticket.id) {
              return openedTicket;
            }

            return item;
          });
        });

        console.warn(ticket, openingTicketId === ticket.id, openedTicket?.prize);

        setResultPrize(openedTicket?.prize ?? null);
        setOpeningTicketId(null);
      }, OPEN_ANIMATION_MS);
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('복권 개봉 중 오류가 발생했습니다.');
      }

      setOpeningTicketId(null);
    }
  };

  return (
    <>
      <main>
        <section>
          <h1 className="title">오늘의 KUZI</h1>
          <p className="description">
            총 <strong>{tickets.length}</strong>장 중 <strong>{remainingCount}</strong>장이
            남아있습니다.
          </p>
        </section>

        {errorMessage ? <p>{errorMessage}</p> : null}

        {isLoading ? (
          <p>상품을 준비하는 중입니다...</p>
        ) : (
          <section className="card__grid" aria-label="복권 목록">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                isAnyOpening={openingTicketId !== null} // ← 추가
                isOpening={openingTicketId === ticket.id}
                onOpen={() => openTicket(ticket)}
                prize={resultPrize ?? undefined}
              />
            ))}
          </section>
        )}

        <footer aria-live="polite">
          언젠가 이 페이지를 방문한 당신에게 행운이 깃들길 바랍니다 🍀
        </footer>
      </main>
    </>
  );
}
