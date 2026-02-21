import './Page.css';

import { useState } from 'react';

import Button from '../components/Button';
import Input from '../components/Input';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import Modal from '../components/Modal';

type ProfileEditPageProps = {
  onLogout?: () => void;
};

const ProfileEditPage = ({ onLogout }: ProfileEditPageProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <Section tight aria-label="회원정보 수정 페이지">
      <Container>
        <section className="page">
          <header className="page-head">
            <h1 className="page__title">회원정보 수정</h1>
            <p className="page__description">프로필 정보를 수정하고 저장할 수 있습니다.</p>
            {onLogout ? (
              <div>
                <Button type="button" variant="secondary" onClick={onLogout}>
                  로그아웃
                </Button>
              </div>
            ) : null}
          </header>

          <form className="panel form-grid" onSubmit={(event) => event.preventDefault()}>
            <Input label="닉네임" type="text" defaultValue="쿠지러버" />
            <Input label="연락처" type="tel" defaultValue="010-0000-0000" />
            <Input label="배송지" type="text" defaultValue="서울시" />

            <Button
              type="button"
              onClick={() => {
                setIsModalOpen(true);
              }}
            >
              변경사항 저장
            </Button>
          </form>

          <Modal
            title="저장 완료"
            open={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
            }}
          >
            회원정보가 정상적으로 저장되었습니다.
          </Modal>
        </section>
      </Container>
    </Section>
  );
};

export default ProfileEditPage;
