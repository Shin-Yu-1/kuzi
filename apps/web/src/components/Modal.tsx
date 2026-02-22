import './Modal.css';

import type { PropsWithChildren } from 'react';
import { useEffect, useId } from 'react';

import Button from './Button';

type ModalProps = PropsWithChildren<{
  title: string;
  open: boolean;
  onClose: () => void;
}>;

const Modal = ({ title, open, onClose, children }: ModalProps) => {
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="ui-modal__overlay" role="presentation" onClick={onClose}>
      <div
        className="ui-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className="ui-modal__header">
          <h3 id={titleId}>{title}</h3>
          <Button variant="ghost" onClick={onClose} aria-label="모달 닫기">
            닫기
          </Button>
        </div>
        <div className="ui-modal__body">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
