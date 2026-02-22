import './LotterySection.css';

import { useEffect, useMemo, useState } from 'react';

import Button from '../../components/Button';
import Container from '../../components/layout/Container';
import Section from '../../components/layout/Section';
import Modal from '../../components/Modal';
import type { ApiResponse, LotteryResponse, OpenTicket, Prize, Ticket } from '../../types/types';
import TicketCard from './components/TicketCard';

const OPEN_ANIMATION_MS = 900;

const LotterySection = () => {
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [openingTicketId, setOpeningTicketId] = useState<number | null>(null);
  const [scratchEnabledTicketId, setScratchEnabledTicketId] = useState<number | null>(null);
  const [pendingTicket, setPendingTicket] = useState<Ticket | null>(null);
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
      const payload = (await response.json()) as ApiResponse<OpenTicket | null>;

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

        setResultPrize(openedTicket.prize);
        setScratchEnabledTicketId((previous) => (previous === ticket.id ? null : previous));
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

  const requestTicketConfirm = (ticket: Ticket) => {
    setPendingTicket(ticket);
  };

  const closeConfirm = () => {
    setPendingTicket(null);
  };

  const confirmScratch = () => {
    if (!pendingTicket) {
      return;
    }

    const targetId = pendingTicket.id;
    setPendingTicket(null);
    setScratchEnabledTicketId(targetId);
  };

  return (
    <Section tight aria-label="메인 복권 영역">
      <Container>
        <section className="lottery-page">
          <header className="lottery-head">
            <h1 className="lottery-title">복권 뽑기</h1>
            <p className="lottery-description">
              총 <strong>{tickets.length}</strong>장 중 <strong>{remainingCount}</strong>장이 남아있습니다.
            </p>
          </header>

          {errorMessage ? (
            <p className="lottery-status lottery-status--error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          {isLoading ? (
            <p className="lottery-status">상품을 준비하는 중입니다...</p>
          ) : (
            <section className="card__grid" aria-label="복권 목록">
              {tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  canScratch={scratchEnabledTicketId === ticket.id}
                  ticket={ticket}
                  isAnyOpening={openingTicketId !== null}
                  isOpening={openingTicketId === ticket.id}
                  onRequestScratch={requestTicketConfirm}
                  onOpen={openTicket}
                  prize={resultPrize ?? undefined}
                />
              ))}
            </section>
          )}

          <Modal title="복권 개봉 확인" open={pendingTicket !== null} onClose={closeConfirm}>
            <p>
              {pendingTicket ? `${pendingTicket.id}번 복권을 개봉할까요?` : '복권을 개봉할까요?'}
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
              <Button type="button" variant="secondary" onClick={closeConfirm}>
                취소
              </Button>
              <Button type="button" onClick={confirmScratch}>
                스크래치 시작
              </Button>
            </div>
          </Modal>
        </section>
      </Container>
    </Section>
  );
};

export default LotterySection;
