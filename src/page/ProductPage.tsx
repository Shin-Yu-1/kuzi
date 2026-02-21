import './Page.css';

import Container from '../components/layout/Container';
import Section from '../components/layout/Section';

const products = [
  { grade: 'A', name: '유키 미쿠 ~2026~ 피규어', qty: 2 },
  { grade: 'B', name: '유키 미쿠 2026 빅 아크릴 스탠드', qty: 2 },
  { grade: 'R', name: '유키미쿠 올스타즈 러버 참', qty: 25 },
  { grade: 'S', name: '유키미쿠 올스타즈 클리어 포스터', qty: 26 },
];

const ProductPage = () => {
  return (
    <Section tight aria-label="상품 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">오늘의 KUZI 상품</h1>
            <p className="page__description">복권에서 당첨 가능한 등급별 경품 목록입니다.</p>
          </header>

          <div className="product-grid">
            {products.map((item) => (
              <article className="product-card" key={item.grade}>
                <strong>{item.grade}상</strong>
                <p>{item.name}</p>
                <p className="meta">수량: {item.qty}개</p>
              </article>
            ))}
          </div>
        </section>
      </Container>
    </Section>
  );
};

export default ProductPage;
