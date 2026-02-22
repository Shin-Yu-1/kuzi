import './Page.css';

import Button from '../components/Button';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';

const PaymentCheckoutPage = () => {
  const qty = Number(new URLSearchParams(window.location.search).get('qty') ?? '1');
  const normalizedQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;

  return (
    <Section tight aria-label="결제 진행 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">결제 진행</h1>
            <p className="page__description">선택한 수량 {normalizedQty}개에 대한 결제를 진행합니다.</p>
          </header>

          <section className="panel form-grid">
            <p>다음 단계에서 결제 주문 생성 및 결제 위젯 연동이 수행됩니다.</p>
            <Button type="button" onClick={() => window.location.assign('/lottery')}>
              오늘의 복권으로 돌아가기
            </Button>
          </section>
        </section>
      </Container>
    </Section>
  );
};

export default PaymentCheckoutPage;
