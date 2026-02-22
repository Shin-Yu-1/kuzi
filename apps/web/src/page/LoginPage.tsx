import './Page.css';

import Button from '../components/Button';
import Input from '../components/Input';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';

type LoginPageProps = {
  onLoginSuccess?: () => void;
};

const LoginPage = ({ onLoginSuccess }: LoginPageProps) => {
  return (
    <Section tight aria-label="로그인 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">로그인</h1>
            <p className="page__description">계정으로 로그인해 복권 개봉과 당첨내역을 확인하세요.</p>
          </header>

          <form
            className="panel form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              onLoginSuccess?.();
            }}
          >
            <Input label="이메일" type="email" placeholder="kuzi@example.com" required />
            <Input label="비밀번호" type="password" placeholder="비밀번호" required />
            <Button type="submit" fullWidth>
              로그인
            </Button>
          </form>
        </section>
      </Container>
    </Section>
  );
};

export default LoginPage;
