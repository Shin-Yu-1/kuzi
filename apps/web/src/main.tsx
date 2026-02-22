import './styles/reset.css';
import './styles/tokens.css';
import './styles/base.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';

async function enableMocking() {
  const useMock = import.meta.env.VITE_USE_MSW === 'true';

  if (import.meta.env.DEV && useMock) {
    const { worker } = await import('./mocks/browser');
    await worker.start({
      onUnhandledRequest: 'bypass',
    });
  }
}

enableMocking().then(() => {
  const container = document.getElementById('root');
  if (!container) {
    throw new Error('root element not found');
  }

  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
