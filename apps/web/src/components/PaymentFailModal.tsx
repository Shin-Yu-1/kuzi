import Button from './Button';
import Modal from './Modal';

type PaymentFailModalProps = {
  open: boolean;
  message: string;
  onClose: () => void;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryLabel?: string;
  code?: string | null;
};

const PaymentFailModal = ({
  open,
  message,
  onClose,
  onRetry,
  retryLabel = '결제 다시 시도',
  secondaryLabel = '닫기',
  code,
}: PaymentFailModalProps) => {
  return (
    <Modal title="결제에 실패했습니다" open={open} onClose={onClose}>
      <p>{message || '결제를 완료하지 못했습니다.'}</p>
      {code ? <p className="page__description">오류 코드: {code}</p> : null}
      <div className="action-row">
        <Button type="button" variant="secondary" onClick={onClose}>
          {secondaryLabel}
        </Button>
        {onRetry ? (
          <Button type="button" onClick={onRetry}>
            {retryLabel}
          </Button>
        ) : null}
      </div>
    </Modal>
  );
};

export default PaymentFailModal;
