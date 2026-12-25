import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { SCHOOL } from '../data/seed.js';
import { Avatar } from './ui.jsx';

export default function Layout() {
  const { user, logout, toast, resetData } = useApp();
  const [open, setOpen] = useState(false);
  const { role, refId } = user;

  const links = [
    ['', 'speedometer2', 'Dashboard'],
    role !== 'student' && ['students', 'people', 'Students'],
    role === 'student' && [`students/${refId}`, 'person-badge', 'My Profile'],
    role === 'admin' && ['teachers', 'person-workspace', 'Teachers'],
    role === 'teacher' && [`teachers/${refId}`, 'person-badge', 'My Profile'],
    role !== 'student' && ['classes', 'building', 'Classes'],
    ['attendance', 'calendar-check', 'Attendance'],
    ['timetable', 'clock', 'Timetable'],
    ['exams', 'award', 'Exams & Results'],
    role !== 'teacher' && ['fees', 'cash-coin', 'Fees'],
  ].filter(Boolean);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link to="/" className="brand text-white text-decoration-none mb-4">
          <i className="bi bi-mortarboard-fill" /> {SCHOOL.name}
        </Link>
        <nav className="nav flex-column gap-1">
          {links.map(([to, icon, label]) => (
            <NavLink key={label} to={`/app${to ? `/${to}` : ''}`} end={!to} className="nav-link" onClick={() => setOpen(false)}>
              <i className={`bi bi-${icon}`} /> {label}
            </NavLink>
          ))}
        </nav>
        {role === 'admin' && (
          <button className="btn btn-sm btn-outline-light mt-auto" onClick={() => window.confirm('Restore the original sample data?') && resetData()}>
            <i className="bi bi-arrow-counterclockwise me-1" /> Reset sample data
          </button>
        )}
      </aside>
      {open && <button className="backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="btn btn-light d-lg-none" aria-label="Open menu" onClick={() => setOpen(true)}>
            <i className="bi bi-list" />
          </button>
          <span className="text-secondary small d-none d-sm-inline">Academic session {SCHOOL.session}</span>
          <div className="ms-auto d-flex align-items-center gap-2">
            <Avatar name={user.name} />
            <div className="lh-sm d-none d-sm-block">
              <div className="fw-semibold small">{user.name}</div>
              <div className="text-secondary small text-capitalize">{role}</div>
            </div>
            <button className="btn btn-sm btn-outline-secondary ms-2" onClick={logout}>
              <i className="bi bi-box-arrow-right" /> Logout
            </button>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>

      {toast && <div className="app-toast" role="status"><i className="bi bi-check-circle-fill me-2" />{toast}</div>}
    </div>
  );
}
