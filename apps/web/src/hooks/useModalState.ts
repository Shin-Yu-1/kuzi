import { useCallback, useState } from 'react';

type ModalState = {
  isOpen: boolean;
  message: string;
};

export const useModalState = () => {
  const [state, setState] = useState<ModalState>({ isOpen: false, message: '' });

  const open = useCallback((message = '') => {
    setState({ isOpen: true, message });
  }, []);

  const close = useCallback(() => {
    setState({ isOpen: false, message: '' });
  }, []);

  return {
    isOpen: state.isOpen,
    message: state.message,
    open,
    close,
  };
};
