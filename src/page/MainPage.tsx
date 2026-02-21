import './Page.css';

import type { MouseEvent } from 'react';
import { useEffect, useState } from 'react';

import figure1 from '../assets/images/Miku_figure(1).png';
import figure2 from '../assets/images/Miku_figure(2).png';
import figure3 from '../assets/images/Miku_figure(3).png';
import Container from '../components/layout/Container';
import Grid from '../components/layout/Grid';
import Section from '../components/layout/Section';
import Stack from '../components/layout/Stack';

type MainPageProps = {
  isLoggedIn?: boolean;
};

const MainPage = ({ isLoggedIn = false }: MainPageProps) => {
  const [heroImageIndex, setHeroImageIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const id = window.setInterval(() => {
      setHeroImageIndex((prev) => (prev + 1) % 3);
    }, 3000);

    return () => {
      window.clearInterval(id);
    };
  }, []);

  const onNavClick = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const heroImages = [figure1, figure2, figure3];

  return (
    <div className="landing" aria-label="메인 소개 페이지">
      <Section className="landing-hero-section">
        <Container>
          <div className="landing-hero">
            <Stack className="landing-hero__copy" gap="var(--space-24)">
              <p className="eyebrow">TODAY'S LOTTERY</p>
              <h1 className="display-title">원하는 굿즈를 만나는 가장 선명한 방법</h1>
              <p className="lead-copy">
                5초 안에 이해되는 참여 흐름과 즉시 확인 가능한 결과. KUZI는 불필요한 단계 없이 복권
                경험에만 집중합니다.
              </p>
              <div className="action-row">
                <a
                  className="action action--primary"
                  href="/lottery"
                  onClick={(event) => {
                    onNavClick(event, '/lottery');
                  }}
                >
                  복권 바로 시작하기
                </a>
                <a
                  className="action action--secondary"
                  href="/products"
                  onClick={(event) => {
                    onNavClick(event, '/products');
                  }}
                >
                  경품 먼저 보기
                </a>
              </div>
            </Stack>

            <div className="hero-media" aria-hidden="true">
              <img
                key={heroImages[heroImageIndex]}
                className="hero-media__image"
                src={heroImages[heroImageIndex]}
                alt=""
                loading="eager"
              />
              <div className="hero-media__chip">Today&apos;s Draw</div>
              <p className="hero-media__title">SCRATCH TO REVEAL</p>
              <p className="hero-media__body">간결한 화면에서 바로 긁고, 바로 확인하세요.</p>
            </div>
          </div>
        </Container>
      </Section>

      <Section tight>
        <Container>
          <Grid columns={3} className="feature-grid">
            <article className="feature-card">
              <h2>명확한 다음 행동</h2>
              <p>
                항상 한 화면에 한 가지 핵심 행동만 강조해, 사용자가 고민 없이 진행할 수 있습니다.
              </p>
            </article>
            <article className="feature-card">
              <h2>빠른 결과 확인</h2>
              <p>스크래치 인터랙션 이후 당첨 결과를 즉시 반영해 기다림 없이 흐름을 이어갑니다.</p>
            </article>
            <article className="feature-card">
              <h2>접근성 중심 UI</h2>
              <p>키보드 포커스, 충분한 대비, 큰 터치 영역을 기본값으로 제공하도록 설계했습니다.</p>
            </article>
          </Grid>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="split-panel">
            <Stack gap="var(--space-16)">
              <h2 className="section-title-xl">복잡한 설명 대신 핵심 정보 먼저</h2>
              <p className="section-copy">
                상품, 복권, 당첨내역, 프로필 관리까지 주요 작업을 메뉴에서 바로 찾을 수 있도록
                구조를 단순화했습니다.
              </p>
              <a
                className="text-link"
                href="/winners"
                onClick={(event) => {
                  onNavClick(event, '/winners');
                }}
              >
                최근 당첨내역 확인하기
              </a>
            </Stack>
            <div className="split-panel__visual" aria-hidden="true" />
          </div>
        </Container>
      </Section>

      <Section tight>
        <Container>
          <Grid columns={3} className="proof-grid">
            <article className="proof-item">
              <strong>1-Step</strong>
              <p>핵심 액션까지 도달하는 최소 단계</p>
            </article>
            <article className="proof-item">
              <strong>44px+</strong>
              <p>모든 주요 탭/버튼 최소 터치 타겟</p>
            </article>
            <article className="proof-item">
              <strong>Token-Driven</strong>
              <p>컬러/타이포/간격의 일관된 시스템 적용</p>
            </article>
          </Grid>
        </Container>
      </Section>

      <Section className="faq-cta-section">
        <Container>
          <div className="faq-cta">
            <Stack gap="var(--space-16)">
              <h2 className="section-title-xl">{isLoggedIn ? '빠른 이동' : '자주 묻는 질문'}</h2>
              {isLoggedIn ? (
                <>
                  <details>
                    <summary>내 정보는 어디서 수정하나요?</summary>
                    <p>회원정보 수정 페이지에서 연락처/배송지를 바로 수정할 수 있습니다.</p>
                  </details>
                  <details>
                    <summary>최근 당첨 결과는 어디서 확인하나요?</summary>
                    <p>당첨내역 페이지에서 최근 기록을 확인할 수 있습니다.</p>
                  </details>
                </>
              ) : (
                <>
                  <details>
                    <summary>회원가입 없이 복권을 열 수 있나요?</summary>
                    <p>현재는 계정 생성 후 복권 참여가 가능합니다.</p>
                  </details>
                  <details>
                    <summary>당첨 결과는 어디서 확인하나요?</summary>
                    <p>당첨내역 페이지에서 최근 기록을 확인할 수 있습니다.</p>
                  </details>
                </>
              )}
            </Stack>
            <Stack className="faq-cta__action" gap="var(--space-16)">
              {isLoggedIn ? (
                <>
                  <p>복권을 더 열어보거나 계정 정보를 관리하세요.</p>
                  <a
                    className="action action--primary"
                    href="/profile/edit"
                    onClick={(event) => {
                      onNavClick(event, '/profile/edit');
                    }}
                  >
                    회원정보 수정하기
                  </a>
                </>
              ) : (
                <>
                  <p>준비되었다면 지금 바로 시작하세요.</p>
                  <a
                    className="action action--primary"
                    href="/signup"
                    onClick={(event) => {
                      onNavClick(event, '/signup');
                    }}
                  >
                    회원가입 하고 시작하기
                  </a>
                </>
              )}
            </Stack>
          </div>
        </Container>
      </Section>
    </div>
  );
};

export default MainPage;
