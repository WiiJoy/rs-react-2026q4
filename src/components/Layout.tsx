import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header className="site-header">
        <nav className="site-nav">
          <NavLink to="/" end className="nav-link">
            Home
          </NavLink>
          <NavLink to="/about" className="nav-link">
            About
          </NavLink>
        </nav>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
    </>
  );
}
