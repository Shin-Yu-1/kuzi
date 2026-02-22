import { useCallback, useState } from 'react';

type PaymentFailureModalState = {
  isOpen: boolean;
  message: string;
};

export const usePaymentFailureModal = () => {
  const [state, setState] = useState<PaymentFailureModalState>({ isOpen: false, message: '' });

  const openModal = useCallback((message: string) => {
    setState({ isOpen: true, message });
  }, []);

  const closeModal = useCallback(() => {
    setState({ isOpen: false, message: '' });
  }, []);

  return {
    isOpen: state.isOpen,
    message: state.message,
    openModal,
    closeModal,
  };
};
