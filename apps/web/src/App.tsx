import { useEffect, useState } from 'react';

import AuthGuard from './auth/AuthGuard';
import MainLayout from './layout/MainLayout';
import LoginPage from './page/LoginPage';
import MainPage from './page/MainPage';
import ProfileEditPage from './page/ProfileEditPage';
import SignUpPage from './page/SignUpPage';
import { getNavItems, ROUTE_COMPONENTS } from './router/routes';
import { useRouteState } from './router/useRouteState';
import { authStorage, getMe, logout as logoutRequest } from './services/auth';

const LEGACY_LOGIN_FLAG_KEY = 'kuzi:isLoggedIn';

export default function App() {
  const { currentPath, navigate } = useRouteState();
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    localStorage.removeItem(LEGACY_LOGIN_FLAG_KEY);

    const bootstrapAuth = async () => {
      const token = authStorage.getToken();
      if (!token) {
        if (!cancelled) {
          setIsLoggedIn(false);
          setCurrentUserId('');
          setIsAuthReady(true);
        }
        return;
      }

      try {
        const me = await getMe(token);
        if (cancelled) {
          return;
        }
        setIsLoggedIn(true);
        setCurrentUserId(me.userId);
      } catch {
        authStorage.clearToken();
        if (cancelled) {
          return;
        }
        setIsLoggedIn(false);
        setCurrentUserId('');
      } finally {
        if (!cancelled) {
          setIsAuthReady(true);
        }
      }
    };

    bootstrapAuth().catch(() => {
      authStorage.clearToken();
      if (!cancelled) {
        setIsLoggedIn(false);
        setCurrentUserId('');
        setIsAuthReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isAuthReady) {
      return;
    }

    if (!isLoggedIn && (currentPath === '/profile/edit' || currentPath === '/lottery')) {
      navigate('/login');
    }

    if (isLoggedIn && currentPath === '/signup') {
      navigate('/profile/edit');
    }

    if (isLoggedIn && currentPath === '/login') {
      navigate('/profile/edit');
    }
  }, [currentPath, isAuthReady, isLoggedIn, navigate]);

  const navItems = getNavItems(isLoggedIn);

  const handleLogout = async () => {
    const token = authStorage.getToken();

    try {
      if (token) {
        await logoutRequest(token);
      }
    } catch {
      // Clear local auth even if server logout fails.
    } finally {
      authStorage.clearToken();
      localStorage.removeItem(LEGACY_LOGIN_FLAG_KEY);
      setIsLoggedIn(false);
      setCurrentUserId('');
      navigate('/login');
    }
  };

  const CurrentPage = (() => {
    if (currentPath === '/') {
      return <MainPage isLoggedIn={isLoggedIn} />;
    }

    if (currentPath === '/login') {
      return (
        <LoginPage
          onLoginSuccess={(userId) => {
            const params = new URLSearchParams(window.location.search);
            const returnTo = params.get('returnTo') || '/';

            setIsLoggedIn(true);
            setCurrentUserId(userId);
            navigate(returnTo);
          }}
        />
      );
    }

    if (currentPath === '/signup') {
      return (
        <SignUpPage
          onSignUpSuccess={() => {
            setIsLoggedIn(true);
            setCurrentUserId('');
            navigate('/profile/edit');
          }}
        />
      );
    }

    if (currentPath === '/profile/edit') {
      return (
        <ProfileEditPage
          userId={currentUserId}
          onLogout={handleLogout}
        />
      );
    }

    const Component = ROUTE_COMPONENTS[currentPath];
    return <Component />;
  })();

  if (!isAuthReady) {
    return <AuthGuard />;
  }

  return (
    <>
      <AuthGuard />
      <MainLayout
        currentPath={currentPath}
        navItems={navItems}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
        onNavigate={navigate}
      >
        {CurrentPage}
      </MainLayout>
    </>
  );
}
