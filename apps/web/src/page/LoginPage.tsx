import './Page.css';

import { useState } from 'react';

import Button from '../components/Button';
import Input from '../components/Input';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import { authStorage, getMe, login } from '../services/auth';

type LoginPageProps = {
  onLoginSuccess?: (userId: string) => void;
};

const LoginPage = ({ onLoginSuccess }: LoginPageProps) => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <Section tight aria-label="로그인 페이지">
      <Container>
        <section className="page page--auth">
          <header className="page-head">
            <h1 className="page__title">로그인</h1>
            <p className="page__description">계정으로 로그인해 복권 개봉과 당첨내역을 확인하세요.</p>
          </header>

          <form
            className="panel form-grid"
            onSubmit={async (event) => {
              event.preventDefault();
              setErrorMessage('');
              setIsSubmitting(true);

              try {
                const accessToken = await login(userId.trim(), password);
                authStorage.setToken(accessToken);
                const me = await getMe(accessToken);
                onLoginSuccess?.(me.userId);
              } catch (error) {
                if (error instanceof Error) {
                  setErrorMessage(error.message);
                } else {
                  setErrorMessage('로그인 중 오류가 발생했습니다.');
                }
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <Input
              label="아이디"
              type="text"
              placeholder="demo"
              helperText="예시 계정: demo / demo1234"
              value={userId}
              onChange={(event) => {
                setUserId(event.target.value);
              }}
              autoComplete="username"
              required
            />
            <Input
              label="비밀번호"
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
              }}
              autoComplete="current-password"
              required
            />
            {errorMessage ? (
              <p className="lottery-status lottery-status--error" role="alert">
                {errorMessage}
              </p>
            ) : null}
            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? '로그인 중...' : '로그인'}
            </Button>
          </form>
        </section>
      </Container>
    </Section>
  );
};

export default LoginPage;
