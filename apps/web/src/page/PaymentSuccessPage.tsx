import './Page.css';

import { useEffect, useMemo } from 'react';

import { KUJI_PRICE } from '../api/payments';
import Button from '../components/Button';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import PaymentFailModal from '../components/PaymentFailModal';
import { useKujiGrant } from '../hooks/useKujiGrant';
import { useModalState } from '../hooks/useModalState';
import { usePaymentConfirm } from '../hooks/usePaymentConfirm';

const PaymentSuccessPage = () => {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const paymentConfirm = usePaymentConfirm();
  const kujiGrant = useKujiGrant();
  const failureModal = useModalState();
  const qtyFromQuery = Number(params.get('qty') ?? '1');
  const checkoutQty = Number.isFinite(qtyFromQuery) && qtyFromQuery > 0 ? Math.floor(qtyFromQuery) : 1;
  const { confirmFromQuery, isLoading, isSuccess, result } = paymentConfirm;
  const { setGrant, setPaymentFlash } = kujiGrant;
  const { isOpen, message, open: openModal } = failureModal;

  useEffect(() => {
    confirmFromQuery(params)
      .then((result) => {
        const grantedQty = result.qty && result.qty > 0 ? Math.floor(result.qty) : checkoutQty;
        setGrant({ kujiGrantToken: result.kujiGrantToken, remainingCount: grantedQty });
        setPaymentFlash(`결제가 완료되었습니다. 쿠지를 ${grantedQty}회 진행할 수 있습니다.`);
      })
      .catch((error) => {
        openModal(error instanceof Error ? error.message : '결제 검증에 실패했습니다.');
      })
      .catch(() => {
        // no-op
      });
  }, [checkoutQty, confirmFromQuery, openModal, params, setGrant, setPaymentFlash]);

  const goLottery = () => {
    window.location.assign('/lottery');
  };

  return (
    <Section tight aria-label="결제 완료 처리 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">결제 결과 확인</h1>
            <p className="page__description">
              결제 성공 리다이렉트 이후 서버에서 결제 내역을 검증하고 쿠지 이용 권한을 발급합니다.
            </p>
          </header>

          <section className="panel form-grid" aria-live="polite">
            {isLoading ? <p>결제 검증 중입니다...</p> : null}
            {isSuccess ? (
              <>
                <p>결제가 완료되었습니다. 쿠지를 {result?.qty ?? checkoutQty}회 진행할 수 있습니다.</p>
                <p>
                  결제 금액: {new Intl.NumberFormat('ko-KR').format(result?.qty ? result.qty * KUJI_PRICE : checkoutQty * KUJI_PRICE)}
                  원
                </p>
                <Button type="button" onClick={goLottery} fullWidth>
                  복권 페이지로 이동
                </Button>
              </>
            ) : null}
          </section>
        </section>
      </Container>

      <PaymentFailModal
        open={isOpen}
        message={message || '결제 검증에 실패했습니다. 다시 시도해주세요.'}
        onClose={goLottery}
        onRetry={() => {
          window.location.assign(`/payments/checkout?qty=${checkoutQty}`);
        }}
        secondaryLabel="복권 페이지로 이동"
        retryLabel="체크아웃으로 이동"
      />
    </Section>
  );
};

export default PaymentSuccessPage;
