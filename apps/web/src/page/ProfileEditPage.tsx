import './Page.css';

import { useEffect, useState } from 'react';

import Button from '../components/Button';
import Input from '../components/Input';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import Modal from '../components/Modal';
import { authStorage, getMe } from '../services/auth';

type ProfileEditPageProps = {
  userId?: string;
  onLogout?: () => void;
};

const ProfileEditPage = ({ userId, onLogout }: ProfileEditPageProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [resolvedUserId, setResolvedUserId] = useState(userId ?? '');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setResolvedUserId(userId ?? '');
  }, [userId]);

  useEffect(() => {
    const token = authStorage.getToken();
    if (!token || userId) {
      return;
    }

    let cancelled = false;

    const fetchMe = async () => {
      try {
        const me = await getMe(token);
        if (!cancelled) {
          setResolvedUserId(me.userId);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : '사용자 정보를 불러오지 못했습니다.');
        }
      }
    };

    fetchMe().catch(() => {
      if (!cancelled) {
        setErrorMessage('사용자 정보를 불러오지 못했습니다.');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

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
            {errorMessage ? (
              <p className="lottery-status lottery-status--error" role="alert">
                {errorMessage}
              </p>
            ) : null}
            <Input label="아이디" type="text" value={resolvedUserId} readOnly helperText="백엔드 /auth/me 응답값" />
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
