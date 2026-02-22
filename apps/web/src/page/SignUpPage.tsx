import './Page.css';

import { useState } from 'react';

import Button from '../components/Button';
import Input from '../components/Input';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';

type SignUpPageProps = {
  onSignUpSuccess?: () => void;
};

const SignUpPage = ({ onSignUpSuccess }: SignUpPageProps) => {
  const [message, setMessage] = useState('');
  void onSignUpSuccess;

  return (
    <Section tight aria-label="회원가입 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">회원가입</h1>
            <p className="page__description">기본 정보를 입력해 계정을 생성하세요.</p>
          </header>

          <form
            className="panel form-grid"
            onSubmit={(event) => {
              event.preventDefault();
              setMessage('현재 백엔드 API에는 회원가입 엔드포인트가 없습니다. 로그인 페이지에서 데모 계정으로 로그인해주세요.');
            }}
          >
            <Input label="이메일" type="email" placeholder="kuzi@example.com" helperText="로그인 ID로 사용됩니다." required />
            <Input label="닉네임" type="text" placeholder="닉네임" helperText="당첨내역에 표시됩니다." required />
            <Input
              label="비밀번호"
              type="password"
              placeholder="8자 이상"
              helperText="영문, 숫자 조합을 권장합니다."
              required
            />
            {message ? (
              <p className="lottery-status" role="status">
                {message}
              </p>
            ) : null}
            <Button type="submit" fullWidth>
              가입하기
            </Button>
          </form>
        </section>
      </Container>
    </Section>
  );
};

export default SignUpPage;
