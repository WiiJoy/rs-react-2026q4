import { Outlet } from 'react-router-dom';
import { Header } from './Header';

export const Layout = () => (
  <div className="app-layout">
    <Header />
    <main className="app-main">
      <Outlet />
    </main>
  </div>
);
