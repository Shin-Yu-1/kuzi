import './Page.css';

import { useEffect, useMemo, useState } from 'react';

import Button from '../components/Button';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import Modal from '../components/Modal';
import { confirmPayment, KUJI_PRICE, kujiGrantStorage, paymentFlash } from '../services/payments';

const PaymentSuccessPage = () => {
  const [errorMessage, setErrorMessage] = useState('');
  const [isConfirming, setIsConfirming] = useState(true);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const params = useMemo(() => new URLSearchParams(window.location.search), []);

  useEffect(() => {
    const paymentKey = params.get('paymentKey') ?? '';
    const orderId = params.get('orderId') ?? '';
    const amount = Number(params.get('amount') ?? Number.NaN);

    const run = async () => {
      if (!paymentKey || !orderId || !Number.isFinite(amount)) {
        throw new Error('결제 성공 응답값이 올바르지 않습니다.');
      }

      const result = await confirmPayment({ paymentKey, orderId, amount });
      kujiGrantStorage.set(result.kujiGrantToken);
      paymentFlash.set('결제가 완료되었습니다. 쿠지를 1회 진행할 수 있습니다.');
      setIsConfirmed(true);
    };

    run()
      .catch((error) => {
        setErrorMessage(error instanceof Error ? error.message : '결제 검증에 실패했습니다.');
      })
      .finally(() => {
        setIsConfirming(false);
      });
  }, [params]);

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
            {isConfirming ? <p>결제 검증 중입니다...</p> : null}
            {isConfirmed ? (
              <>
                <p>결제가 완료되었습니다. 쿠지를 1회 진행할 수 있습니다.</p>
                <p>결제 금액: {new Intl.NumberFormat('ko-KR').format(KUJI_PRICE)}원</p>
                <Button type="button" onClick={goLottery} fullWidth>
                  복권 페이지로 이동
                </Button>
              </>
            ) : null}
          </section>
        </section>
      </Container>

      <Modal title="결제에 실패했습니다" open={!isConfirming && !isConfirmed} onClose={goLottery}>
        <p>{errorMessage || '결제 검증에 실패했습니다. 다시 시도해주세요.'}</p>
        <div className="action-row">
          <Button type="button" variant="secondary" onClick={goLottery}>
            복권 페이지로 이동
          </Button>
          <Button type="button" onClick={goLottery}>
            결제 다시 시도
          </Button>
        </div>
      </Modal>
    </Section>
  );
};

export default PaymentSuccessPage;
