import './Page.css';

import Button from '../components/Button';
import Input from '../components/Input';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';

type SignUpPageProps = {
  onSignUpSuccess?: () => void;
};

const SignUpPage = ({ onSignUpSuccess }: SignUpPageProps) => {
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
              onSignUpSuccess?.();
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
