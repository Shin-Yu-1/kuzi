import './Page.css';

import { useEffect, useMemo } from 'react';

import { KUJI_PRICE } from '../api/payments';
import Button from '../components/Button';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import PaymentFailModal from '../components/PaymentFailModal';
import { useModalState } from '../hooks/useModalState';
import { usePaymentCheckout } from '../hooks/usePaymentCheckout';
import { useQuantityPricing } from '../hooks/useQuantityPricing';
import { useTossPaymentRequest } from '../hooks/useTossPaymentRequest';

const PaymentCheckoutPage = () => {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const queryQty = Number(params.get('qty') ?? '1');
  const checkoutQty = useQuantityPricing({
    unitPrice: KUJI_PRICE,
    min: 1,
    max: 10,
    initialQty: Number.isFinite(queryQty) ? Math.floor(queryQty) : 1,
  });
  const checkout = usePaymentCheckout();
  const failModal = useModalState();
  const { prepare, data, isLoading, error: checkoutError } = checkout;
  const {
    open: openFailModal,
    close: closeFailModal,
    isOpen: isFailOpen,
    message: failMessage,
  } = failModal;
  const tossPayment = useTossPaymentRequest({
    containerId: 'checkout-payment-widget',
    amount: data?.amount ?? checkoutQty.totalPrice,
    enabled: data !== null,
  });

  useEffect(() => {
    window.history.replaceState({}, '', `/payments/checkout?qty=${checkoutQty.qty}`);
  }, [checkoutQty.qty]);

  useEffect(() => {
    prepare(checkoutQty.qty).catch((error) => {
      openFailModal(error instanceof Error ? error.message : '결제 주문 생성에 실패했습니다.');
    });
  }, [checkoutQty.qty, openFailModal, prepare]);

  useEffect(() => {
    if (!tossPayment.error) {
      return;
    }
    openFailModal(tossPayment.error);
  }, [openFailModal, tossPayment.error]);

  const requestPayment = async () => {
    if (!data) {
      openFailModal('결제 주문 정보가 없습니다. 다시 시도해주세요.');
      return;
    }

    try {
      await tossPayment.requestPayment({
        orderId: data.orderId,
        orderName: data.orderName,
        qty: checkoutQty.qty,
      });
    } catch (error) {
      openFailModal(error instanceof Error ? error.message : '결제 요청에 실패했습니다.');
    }
  };

  return (
    <Section tight aria-label="결제 진행 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">결제 진행</h1>
            <p className="page__description">
              선택한 수량과 금액을 확인한 뒤 테스트 결제를 진행하세요.
            </p>
          </header>

          <section className="panel" aria-label="결제 정보">
            <div className="purchase-summary__rows">
              <div className="purchase-summary__row">
                <span>수량</span>
                <div className="action-row">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={checkoutQty.dec}
                    disabled={checkoutQty.qty <= checkoutQty.min}
                  >
                    -
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      // noop
                    }}
                    aria-label="선택 수량"
                  >
                    {checkoutQty.qty}개
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={checkoutQty.inc}
                    disabled={checkoutQty.qty >= checkoutQty.max}
                  >
                    +
                  </Button>
                </div>
              </div>
              <div className="purchase-summary__row">
                <span>총 금액</span>
                <strong>{checkoutQty.formatPrice(checkoutQty.totalPrice)}원</strong>
              </div>
            </div>
          </section>

          <section className="panel form-grid">
            <p className="page__description">
              {isLoading
                ? '결제 주문을 준비하는 중입니다...'
                : '결제 수단을 선택하고 결제를 진행하세요.'}
            </p>
            <div id="checkout-payment-widget" className="checkout-widget" />
            <Button
              type="button"
              onClick={requestPayment}
              disabled={!tossPayment.isReady || isLoading || tossPayment.isRequesting}
            >
              {tossPayment.isRequesting
                ? '결제 요청 중...'
                : tossPayment.isReady
                  ? '결제 진행'
                  : '결제 위젯 준비 중...'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => window.location.assign('/lottery')}
            >
              오늘의 복권으로 돌아가기
            </Button>
          </section>
        </section>
      </Container>

      <PaymentFailModal
        open={isFailOpen}
        message={failMessage || checkoutError || '결제를 진행할 수 없습니다.'}
        onClose={closeFailModal}
        onRetry={() => {
          closeFailModal();
          prepare(checkoutQty.qty).catch(() => {
            // handled by modal state
          });
        }}
      />
    </Section>
  );
};

export default PaymentCheckoutPage;
