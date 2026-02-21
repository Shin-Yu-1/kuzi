import './MainLayout.css';

import type { PropsWithChildren } from 'react';
import { useEffect, useState } from 'react';

import Container from '../components/layout/Container';

type NavItem = {
  label: string;
  path: string;
};

type MainLayoutProps = PropsWithChildren<{
  currentPath: string;
  navItems: NavItem[];
  onNavigate: (path: string) => void;
}>;

const MainLayout = ({ children, currentPath, navItems, onNavigate }: MainLayoutProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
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

              <a
                href="/lottery"
                className="header-cta"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate('/lottery');
                }}
              >
                지금 시작
              </a>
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
