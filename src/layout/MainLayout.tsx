import './MainLayout.css';

import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useEffect, useState } from 'react';

import Container from '../components/layout/Container';

type NavItem = {
  label: string;
  path: string;
};

type MainLayoutProps = PropsWithChildren<{
  currentPath: string;
  isLoggedIn: boolean;
  navItems: NavItem[];
  onNavigate: (path: string) => void;
  onLogout: () => void;
}>;

const MainLayout = ({ children, currentPath, isLoggedIn, navItems, onNavigate, onLogout }: MainLayoutProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [currentPath]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <Container>
          <div className="app-header__inner">
            <button
              type="button"
              className="brand"
              onClick={() => {
                onNavigate('/');
              }}
            >
              KUZI
            </button>

            <button
              type="button"
              className="nav-toggle"
              aria-label="메뉴 열기"
              aria-controls="primary-nav"
              aria-expanded={isMenuOpen}
              onClick={() => {
                setIsMenuOpen((prev) => !prev);
              }}
            >
              <span />
              <span />
            </button>

            <nav id="primary-nav" className={`app-nav ${isMenuOpen ? 'is-open' : ''}`} aria-label="주요 메뉴">
              <ul className="nav-list">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      className={currentPath === item.path ? 'is-active' : ''}
                      aria-current={currentPath === item.path ? 'page' : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate(item.path);
                      }}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>

              {isLoggedIn ? (
                <div className="user-menu-wrap">
                  <button
                    type="button"
                    className="header-cta header-cta--user"
                    aria-haspopup="menu"
                    aria-expanded={isUserMenuOpen}
                    onClick={() => {
                      setIsUserMenuOpen((prev) => !prev);
                    }}
                  >
                    <UserRound size={18} />
                    내 계정
                    <ChevronDown size={16} />
                  </button>

                  {isUserMenuOpen ? (
                    <div className="user-menu" role="menu" aria-label="사용자 메뉴">
                      <button
                        type="button"
                        role="menuitem"
                        className="user-menu__item"
                        onClick={() => {
                          onNavigate('/profile/edit');
                        }}
                      >
                        <UserRound size={16} />
                        회원정보 변경
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="user-menu__item"
                        onClick={onLogout}
                      >
                        <LogOut size={16} />
                        로그아웃
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <a
                  href="/login"
                  className="header-cta"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate('/login');
                  }}
                >
                  로그인
                </a>
              )}
            </nav>
          </div>
        </Container>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer" aria-live="polite">
        Build for clarity, made for lucky moments.
      </footer>
    </div>
  );
};

export default MainLayout;
