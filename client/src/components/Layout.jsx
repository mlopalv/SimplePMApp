import { NavLink, Outlet } from 'react-router';
import StatusFooter from './StatusFooter.jsx';

export default function Layout() {
  return (
    <div className="app">
      <header className="topbar">
        <NavLink to="/projects" className="brand">Simple PM</NavLink>
        <nav aria-label="Main">
          <NavLink to="/projects">Projects</NavLink>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
      <StatusFooter />
    </div>
  );
}
