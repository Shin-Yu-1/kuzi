import './Page.css';

import Container from '../components/layout/Container';
import Section from '../components/layout/Section';

const winners = [
  { id: 1, grade: 'A', prize: '유키 미쿠 ~2026~ 피규어', date: '2026-02-18' },
  { id: 2, grade: 'R', prize: '유키미쿠 올스타즈 러버 참', date: '2026-02-19' },
  { id: 3, grade: 'S', prize: '유키미쿠 올스타즈 클리어 포스터', date: '2026-02-20' },
];

const WinnersPage = () => {
  return (
    <Section tight aria-label="당첨 내역 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">당첨내역</h1>
            <p className="page__description">최근 당첨 기록을 확인할 수 있습니다.</p>
          </header>

          <div className="winner-list">
            {winners.map((winner) => (
              <article className="winner-item" key={winner.id}>
                <strong>{winner.grade}상</strong>
                <span>{winner.prize}</span>
                <time dateTime={winner.date}>{winner.date}</time>
              </article>
            ))}
          </div>
        </section>
      </Container>
    </Section>
  );
};

export default WinnersPage;
