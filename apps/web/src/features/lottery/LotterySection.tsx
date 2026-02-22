import './LotterySection.css';

import { useEffect, useMemo, useRef, useState } from 'react';

import Button from '../../components/Button';
import Container from '../../components/layout/Container';
import Section from '../../components/layout/Section';
import Modal from '../../components/Modal';
import { buildPaymentRedirectUrls, consumeKujiGrant, kujiGrantStorage, paymentFlash, preparePayment } from '../../services/payments';
import type { ApiResponse, LotteryResponse, OpenTicket, Prize, Ticket } from '../../types/types';
import TicketCard from './components/TicketCard';

const OPEN_ANIMATION_MS = 900;
const TOSS_WIDGET_SCRIPT_URL = 'https://js.tosspayments.com/v1/payment-widget';

type PaymentOrder = {
  orderId: string;
  amount: number;
  orderName: string;
};

type PaymentFailureState = {
  open: boolean;
  message: string;
};

const LotterySection = () => {
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [openingTicketId, setOpeningTicketId] = useState<number | null>(null);
  const [scratchEnabledTicketId, setScratchEnabledTicketId] = useState<number | null>(null);
  const [pendingTicket, setPendingTicket] = useState<Ticket | null>(null);
  const [resultPrize, setResultPrize] = useState<Prize | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [paymentOrder, setPaymentOrder] = useState<PaymentOrder | null>(null);
  const [isPreparingPayment, setIsPreparingPayment] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isPaymentWidgetReady, setIsPaymentWidgetReady] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState('');
  const [paymentFailure, setPaymentFailure] = useState<PaymentFailureState>({ open: false, message: '' });
  const paymentWidgetRef = useRef<TossPaymentWidgetInstance | null>(null);
  const paymentMethodContainerRef = useRef<HTMLDivElement | null>(null);

  const openedCount = useMemo(() => {
    return tickets.filter((ticket) => ticket.opened).length;
  }, [tickets]);

  const remainingCount = tickets.length - openedCount;

  useEffect(() => {
    const flashMessage = paymentFlash.consume();
    if (flashMessage) {
      setPaymentNotice(flashMessage);
    } else if (kujiGrantStorage.get()) {
      setPaymentNotice('결제가 완료되었습니다. 쿠지를 1회 진행할 수 있습니다.');
    }
  }, []);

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

  useEffect(() => {
    const paymentMethodContainer = paymentMethodContainerRef.current;
    if (!isPaymentModalOpen || !paymentOrder || !paymentMethodContainer) {
      return;
    }

    let cancelled = false;

    const loadWidget = async () => {
      setIsPaymentWidgetReady(false);

      const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY;
      if (!clientKey) {
        throw new Error('Toss 테스트 결제 키가 설정되지 않았습니다. VITE_TOSS_CLIENT_KEY를 확인해주세요.');
      }

      if (!window.PaymentWidget) {
        await new Promise<void>((resolve, reject) => {
          const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${TOSS_WIDGET_SCRIPT_URL}"]`);
          if (existingScript) {
            existingScript.addEventListener('load', () => resolve(), { once: true });
            existingScript.addEventListener('error', () => reject(new Error('결제 위젯 스크립트를 불러오지 못했습니다.')), {
              once: true,
            });

            if (window.PaymentWidget) {
              resolve();
            }
            return;
          }

          const script = document.createElement('script');
          script.src = TOSS_WIDGET_SCRIPT_URL;
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('결제 위젯 스크립트를 불러오지 못했습니다.'));
          document.head.appendChild(script);
        });
      }

      if (!window.PaymentWidget) {
        throw new Error('결제 위젯을 초기화하지 못했습니다.');
      }

      const widget = window.PaymentWidget(clientKey, 'ANONYMOUS');
      paymentWidgetRef.current = widget;
      paymentMethodContainer.innerHTML = '';
      widget.renderPaymentMethods('#kuzi-payment-widget', paymentOrder.amount);

      if (!cancelled) {
        setIsPaymentWidgetReady(true);
      }
    };

    loadWidget().catch((error) => {
      if (cancelled) {
        return;
      }
      setIsPaymentModalOpen(false);
      setPaymentFailure({
        open: true,
        message: error instanceof Error ? error.message : '결제 위젯 준비에 실패했습니다.',
      });
    });

    return () => {
      cancelled = true;
    };
  }, [isPaymentModalOpen, paymentOrder]);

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

  const beginPayment = async () => {
    setIsPreparingPayment(true);
    setPaymentNotice('');

    try {
      const order = await preparePayment();
      setPaymentOrder(order);
      setIsPaymentModalOpen(true);
    } catch (error) {
      setPaymentFailure({
        open: true,
        message: error instanceof Error ? error.message : '결제 주문 준비에 실패했습니다.',
      });
    } finally {
      setIsPreparingPayment(false);
    }
  };

  const consumeGrantAndEnableScratch = async (ticketId: number) => {
    const grantToken = kujiGrantStorage.get();
    if (!grantToken) {
      await beginPayment();
      return;
    }

    try {
      await consumeKujiGrant(grantToken);
      kujiGrantStorage.clear();
      setPaymentNotice('');
      setScratchEnabledTicketId(ticketId);
    } catch (error) {
      kujiGrantStorage.clear();
      setPaymentNotice('');
      setPaymentFailure({
        open: true,
        message: error instanceof Error ? error.message : '쿠지 이용 권한 확인에 실패했습니다.',
      });
    }
  };

  const confirmScratch = () => {
    if (!pendingTicket || isPreparingPayment) {
      return;
    }

    const targetId = pendingTicket.id;
    setPendingTicket(null);
    consumeGrantAndEnableScratch(targetId).catch((error) => {
      setPaymentFailure({
        open: true,
        message: error instanceof Error ? error.message : '결제 처리 중 오류가 발생했습니다.',
      });
    });
  };

  const requestTossPayment = async () => {
    if (!paymentOrder || !paymentWidgetRef.current) {
      setPaymentFailure({
        open: true,
        message: '결제 위젯이 아직 준비되지 않았습니다.',
      });
      return;
    }

    const { successUrl, failUrl } = buildPaymentRedirectUrls();

    try {
      await paymentWidgetRef.current.requestPayment({
        orderId: paymentOrder.orderId,
        orderName: paymentOrder.orderName,
        successUrl,
        failUrl,
        customerName: 'KUZI 사용자',
      });
    } catch (error) {
      setPaymentFailure({
        open: true,
        message: error instanceof Error ? error.message : '결제 요청에 실패했습니다.',
      });
    }
  };

  const closePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setPaymentOrder(null);
    setIsPaymentWidgetReady(false);
    paymentWidgetRef.current = null;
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

          {paymentNotice ? (
            <p className="lottery-status" role="status">
              {paymentNotice}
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
              <Button type="button" onClick={confirmScratch} disabled={isPreparingPayment}>
                {isPreparingPayment ? '결제 준비 중...' : '스크래치 시작'}
              </Button>
            </div>
          </Modal>

          <Modal title="테스트 결제" open={isPaymentModalOpen} onClose={closePaymentModal}>
            <div className="payment-modal__content">
              <p className="payment-modal__description">
                쿠지를 진행하려면 테스트 결제를 완료해주세요. 결제 완료 후 쿠지를 1회 진행할 수 있습니다.
              </p>
              <div className="payment-modal__summary" aria-label="결제 정보">
                <span>결제 금액</span>
                <strong>{paymentOrder ? `${new Intl.NumberFormat('ko-KR').format(paymentOrder.amount)}원` : '-'}</strong>
              </div>
              <div ref={paymentMethodContainerRef} id="kuzi-payment-widget" className="payment-modal__widget" />
              <div className="payment-modal__actions">
                <Button type="button" variant="secondary" onClick={closePaymentModal}>
                  닫기
                </Button>
                <Button type="button" onClick={requestTossPayment} disabled={!isPaymentWidgetReady}>
                  {isPaymentWidgetReady ? '결제 진행' : '결제 위젯 준비 중...'}
                </Button>
              </div>
            </div>
          </Modal>

          <Modal
            title="결제에 실패했습니다"
            open={paymentFailure.open}
            onClose={() => {
              setPaymentFailure({ open: false, message: '' });
            }}
          >
            <p>{paymentFailure.message || '결제를 완료하지 못했습니다.'}</p>
            <div className="payment-modal__actions">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setPaymentFailure({ open: false, message: '' });
                }}
              >
                닫기
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setPaymentFailure({ open: false, message: '' });
                  beginPayment().catch(() => {
                    // Error state is handled inside beginPayment.
                  });
                }}
              >
                결제 다시 시도
              </Button>
            </div>
          </Modal>
        </section>
      </Container>
    </Section>
  );
};

export default LotterySection;
