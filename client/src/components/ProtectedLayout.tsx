import { Navigate, Outlet, useLocation } from 'react-router';
import { useShop } from '../ShopContext.js';
import { Header } from './Header.js';

export function ProtectedLayout() {
  const { user, loggedOut } = useShop();
  const location = useLocation();

  if (user === undefined) return null;
  if (user === null) {
    return <Navigate to="/login" replace state={loggedOut ? undefined : { from: location.pathname + location.search }} />;
  }
  return (
    <div className="page">
      <Header />
      <Outlet />
    </div>
  );
}
