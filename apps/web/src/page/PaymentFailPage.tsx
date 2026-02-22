import './Page.css';

import { useEffect, useMemo } from 'react';

import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import PaymentFailModal from '../components/PaymentFailModal';
import { useModalState } from '../hooks/useModalState';

const PaymentFailPage = () => {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const failureModal = useModalState();
  const { isOpen, open: openModal, message: modalMessage } = failureModal;
  const message = params.get('message') || '결제 처리 중 오류가 발생했습니다.';
  const code = params.get('code');
  const qty = Number(params.get('qty') ?? '1');
  const checkoutQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;

  useEffect(() => {
    openModal(message);
  }, [message, openModal]);

  const goLottery = () => {
    window.location.assign('/lottery');
  };

  return (
    <Section tight aria-label="결제 실패 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">결제 실패</h1>
            <p className="page__description">결제를 완료하지 못했습니다. 다시 시도해주세요.</p>
          </header>
        </section>
      </Container>

      <PaymentFailModal
        open={isOpen}
        message={modalMessage || message}
        code={code}
        onClose={goLottery}
        onRetry={() => {
          window.location.assign(`/payments/checkout?qty=${checkoutQty}`);
        }}
        secondaryLabel="돌아가기"
        retryLabel="체크아웃으로 이동"
      />
    </Section>
  );
};

export default PaymentFailPage;
