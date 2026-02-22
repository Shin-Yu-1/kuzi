import './Page.css';

import { useMemo } from 'react';

import Button from '../components/Button';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import Modal from '../components/Modal';

const PaymentFailPage = () => {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const message = params.get('message') || '결제 처리 중 오류가 발생했습니다.';
  const code = params.get('code');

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

      <Modal title="결제에 실패했습니다" open onClose={goLottery}>
        <p>{message}</p>
        {code ? <p className="page__description">오류 코드: {code}</p> : null}
        <div className="action-row">
          <Button type="button" variant="secondary" onClick={goLottery}>
            돌아가기
          </Button>
          <Button type="button" onClick={goLottery}>
            결제 다시 시도
          </Button>
        </div>
      </Modal>
    </Section>
  );
};

export default PaymentFailPage;
