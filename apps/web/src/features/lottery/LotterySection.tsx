import './LotterySection.css';

import { useEffect, useMemo, useState } from 'react';

import { KUJI_PRICE } from '../../api/payments';
import Button from '../../components/Button';
import Container from '../../components/layout/Container';
import Section from '../../components/layout/Section';
import Modal from '../../components/Modal';
import PaymentFailModal from '../../components/PaymentFailModal';
import PurchaseSummaryCard from '../../components/PurchaseSummaryCard';
import { useKujiGrant } from '../../hooks/useKujiGrant';
import { useModalState } from '../../hooks/useModalState';
import { useQuantityPricing } from '../../hooks/useQuantityPricing';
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
  const [paymentNotice, setPaymentNotice] = useState('');
  const quantityPricing = useQuantityPricing({
    unitPrice: KUJI_PRICE,
    min: 1,
    max: 10,
    initialQty: 1,
  });
  const kujiGrant = useKujiGrant();
  const paymentFailureModal = useModalState();
  const { canPlay, consumeGrant, consumePaymentFlash, error: kujiGrantError, grant } = kujiGrant;
  const {
    isOpen: isPaymentFailureOpen,
    message: paymentFailureMessage,
    open: openPaymentFailureModal,
    close: closePaymentFailureModal,
  } = paymentFailureModal;
  const openedCount = useMemo(() => {
    return tickets.filter((ticket) => ticket.opened).length;
  }, [tickets]);

  const remainingCount = tickets.length - openedCount;

  const goCheckout = () => {
    window.location.assign(`/payments/checkout?qty=${quantityPricing.qty}`);
  };

  useEffect(() => {
    const flashMessage = consumePaymentFlash();
    if (flashMessage) {
      setPaymentNotice(flashMessage);
    } else if (canPlay) {
      setPaymentNotice(`쿠지를 ${grant?.remainingCount ?? 1}회 진행할 수 있습니다.`);
    }
  }, [canPlay, consumePaymentFlash, grant?.remainingCount]);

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

  const consumeGrantAndEnableScratch = async (ticketId: number) => {
    if (!canPlay) {
      throw new Error('쿠지 이용 권한이 없습니다. 결제를 먼저 진행해주세요.');
      return;
    }

    try {
      await consumeGrant();
      setPaymentNotice('');
      setScratchEnabledTicketId(ticketId);
    } catch (error) {
      setPaymentNotice('');
      openPaymentFailureModal(
        error instanceof Error ? error.message : '쿠지 이용 권한 확인에 실패했습니다.',
      );
    }
  };

  const confirmScratch = () => {
    if (!pendingTicket || kujiGrant.isLoading) {
      return;
    }

    const targetId = pendingTicket.id;
    setPendingTicket(null);
    consumeGrantAndEnableScratch(targetId).catch((error) => {
      openPaymentFailureModal(
        error instanceof Error ? error.message : '결제 처리 중 오류가 발생했습니다.',
      );
    });
  };

  return (
    <Section tight aria-label="메인 복권 영역">
      <Container>
        <section className="lottery-page">
          <header className="lottery-head">
            <h1 className="lottery-title">복권 뽑기</h1>
            <p className="lottery-description">
              총 <strong>{tickets.length}</strong>장 중 <strong>{remainingCount}</strong>장이
              남아있습니다.
            </p>
          </header>

          {errorMessage ? (
            <p className="lottery-status lottery-status--error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          {paymentNotice ? (
            <p className="lottery-status" role="status">
              {paymentNotice}
            </p>
          ) : null}

          <PurchaseSummaryCard
            qty={quantityPricing.qty}
            minQty={quantityPricing.min}
            maxQty={quantityPricing.max}
            unitPrice={quantityPricing.unitPrice}
            totalPrice={quantityPricing.totalPrice}
            formatPrice={quantityPricing.formatPrice}
            onIncrement={quantityPricing.inc}
            onDecrement={quantityPricing.dec}
            onCheckout={goCheckout}
          />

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
              <Button type="button" onClick={confirmScratch} disabled={kujiGrant.isLoading}>
                {kujiGrant.isLoading ? '권한 확인 중...' : '스크래치 시작'}
              </Button>
            </div>
          </Modal>

          <PaymentFailModal
            open={isPaymentFailureOpen}
            message={paymentFailureMessage || kujiGrantError || '결제를 완료하지 못했습니다.'}
            onClose={closePaymentFailureModal}
            onRetry={() => {
              closePaymentFailureModal();
              goCheckout();
            }}
            retryLabel="체크아웃으로 이동"
          />
        </section>
      </Container>
    </Section>
  );
};

export default LotterySection;
