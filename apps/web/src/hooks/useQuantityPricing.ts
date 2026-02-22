import { useCallback, useMemo, useState } from 'react';

type Options = {
  unitPrice: number;
  min?: number;
  max?: number;
  initialQty?: number;
};

const clamp = (value: number, min: number, max: number) => {
  return Math.min(max, Math.max(min, value));
};

export const useQuantityPricing = ({ unitPrice, min = 1, max = 10, initialQty = 1 }: Options) => {
  const [qty, setQtyState] = useState<number>(() => clamp(initialQty, min, max));

  const setQty = useCallback(
    (nextQty: number) => {
      setQtyState(clamp(nextQty, min, max));
    },
    [max, min],
  );

  const inc = useCallback(() => {
    setQtyState((previous) => clamp(previous + 1, min, max));
  }, [max, min]);

  const dec = useCallback(() => {
    setQtyState((previous) => clamp(previous - 1, min, max));
  }, [max, min]);

  const totalPrice = useMemo(() => qty * unitPrice, [qty, unitPrice]);

  const formatPrice = useCallback((price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  }, []);

  return {
    qty,
    setQty,
    inc,
    dec,
    totalPrice,
    unitPrice,
    min,
    max,
    formatPrice,
  };
};
