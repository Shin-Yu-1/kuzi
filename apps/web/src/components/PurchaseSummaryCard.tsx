import './PurchaseSummaryCard.css';

import Button from './Button';

type PurchaseSummaryCardProps = {
  qty: number;
  minQty: number;
  maxQty: number;
  unitPrice: number;
  totalPrice: number;
  formatPrice: (value: number) => string;
  onIncrement: () => void;
  onDecrement: () => void;
  onCheckout: () => void;
  checkoutLabel?: string;
};

const PurchaseSummaryCard = ({
  qty,
  minQty,
  maxQty,
  unitPrice,
  totalPrice,
  formatPrice,
  onIncrement,
  onDecrement,
  onCheckout,
  checkoutLabel = '결제하고 쿠지하기',
}: PurchaseSummaryCardProps) => {
  return (
    <section className="purchase-summary" aria-label="결제 수량 및 금액 요약">
      <div className="purchase-summary__head">
        <h2 className="purchase-summary__title">결제 수량 선택</h2>
        <p className="purchase-summary__description">결제 완료 후 선택한 수량만큼 쿠지를 진행할 수 있습니다.</p>
      </div>

      <div className="purchase-summary__qty">
        <Button type="button" variant="secondary" onClick={onDecrement} disabled={qty <= minQty} aria-label="수량 감소">
          -
        </Button>
        <div className="purchase-summary__qty-value" aria-live="polite">
          {qty}개
        </div>
        <Button type="button" variant="secondary" onClick={onIncrement} disabled={qty >= maxQty} aria-label="수량 증가">
          +
        </Button>
      </div>

      <div className="purchase-summary__rows">
        <div className="purchase-summary__row">
          <span>단가</span>
          <span>{formatPrice(unitPrice)}원</span>
        </div>
        <div className="purchase-summary__row">
          <span>총 결제 금액</span>
          <strong>{formatPrice(totalPrice)}원</strong>
        </div>
      </div>

      <Button type="button" onClick={onCheckout} fullWidth>
        {checkoutLabel}
      </Button>
    </section>
  );
};

export default PurchaseSummaryCard;
