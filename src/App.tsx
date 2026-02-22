import { useEffect, useState } from 'react';

import MainLayout from './layout/MainLayout';
import LoginPage from './page/LoginPage';
import MainPage from './page/MainPage';
import ProfileEditPage from './page/ProfileEditPage';
import SignUpPage from './page/SignUpPage';
import { getNavItems, ROUTE_COMPONENTS } from './router/routes';
import { useRouteState } from './router/useRouteState';

export default function App() {
  const { currentPath, navigate } = useRouteState();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('kuzi:isLoggedIn') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('kuzi:isLoggedIn', isLoggedIn ? 'true' : 'false');
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn && (currentPath === '/profile/edit' || currentPath === '/lottery')) {
      navigate('/login');
    }

    if (isLoggedIn && currentPath === '/signup') {
      navigate('/profile/edit');
    }

    if (isLoggedIn && currentPath === '/login') {
      navigate('/profile/edit');
    }
  }, [currentPath, isLoggedIn, navigate]);

  const navItems = getNavItems(isLoggedIn);

  const CurrentPage = (() => {
    if (currentPath === '/') {
      return <MainPage isLoggedIn={isLoggedIn} />;
    }

    if (currentPath === '/login') {
      return (
        <LoginPage
          onLoginSuccess={() => {
            setIsLoggedIn(true);
            navigate('/');
          }}
        />
      );
    }

    if (currentPath === '/signup') {
      return (
        <SignUpPage
          onSignUpSuccess={() => {
            setIsLoggedIn(true);
            navigate('/profile/edit');
          }}
        />
      );
    }

    if (currentPath === '/profile/edit') {
      return (
        <ProfileEditPage
          onLogout={() => {
            setIsLoggedIn(false);
            navigate('/login');
          }}
        />
      );
    }

    const Component = ROUTE_COMPONENTS[currentPath];
    return <Component />;
  })();

  return (
    <MainLayout
      currentPath={currentPath}
      navItems={navItems}
      isLoggedIn={isLoggedIn}
      onLogout={() => {
        setIsLoggedIn(false);
        navigate('/login');
      }}
      onNavigate={navigate}
    >
      {CurrentPage}
    </MainLayout>
  );
}
