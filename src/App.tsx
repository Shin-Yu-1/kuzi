import MainLayout from './layout/MainLayout';
import { NAV_ITEMS, ROUTE_COMPONENTS } from './router/routes';
import { useRouteState } from './router/useRouteState';

export default function App() {
  const { currentPath, navigate } = useRouteState();
  const CurrentPage = ROUTE_COMPONENTS[currentPath];

  return (
    <MainLayout currentPath={currentPath} navItems={NAV_ITEMS} onNavigate={navigate}>
      <CurrentPage />
    </MainLayout>
  );
}
