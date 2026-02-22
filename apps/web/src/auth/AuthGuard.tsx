import { useEffect } from 'react';

type UnauthorizedEventDetail = {
  path?: string;
};

const AuthGuard = () => {
  useEffect(() => {
    const handleUnauthorized = (event: Event) => {
      if (window.location.pathname === '/login') {
        return;
      }

      const customEvent = event as CustomEvent<UnauthorizedEventDetail>;
      const returnTo =
        customEvent.detail?.path ?? window.location.pathname + window.location.search;

      window.location.href = `/login?returnTo=${encodeURIComponent(returnTo)}`;
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  return null;
};

export default AuthGuard;
