import { useEffect, useState } from 'react';

import type { RoutePath } from './routes';
import { normalizePath } from './routes';

export const useRouteState = () => {
  const [currentPath, setCurrentPath] = useState<RoutePath>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigate = (path: string) => {
    const nextPath = normalizePath(path);

    if (nextPath === currentPath) {
      return;
    }

    window.history.pushState({}, '', nextPath);
    setCurrentPath(nextPath);
  };

  return {
    currentPath,
    navigate,
  };
};
