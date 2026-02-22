import { useState } from 'react';

type PaymentFailureModalState = {
  isOpen: boolean;
  message: string;
};

export const usePaymentFailureModal = () => {
  const [state, setState] = useState<PaymentFailureModalState>({ isOpen: false, message: '' });

  const openModal = (message: string) => {
    setState({ isOpen: true, message });
  };

  const closeModal = () => {
    setState({ isOpen: false, message: '' });
  };

  return {
    isOpen: state.isOpen,
    message: state.message,
    openModal,
    closeModal,
  };
};
