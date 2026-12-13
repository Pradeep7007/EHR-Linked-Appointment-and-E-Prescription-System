import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Calendar,
  FileText,
  HeartPulse,
  LogOut,
  Pill,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Clinical Dashboard', icon: Activity },
  { to: '/patients', label: 'Patients & Charts', icon: Users },
  { to: '/appointments', label: 'Appointments', icon: Calendar },
  { to: '/notes', label: 'SOAP Notes & Vitals', icon: FileText },
  { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
];

const PAGE_TITLES = {
  '/': { title: 'Clinical Overview', subtitle: 'Real-time census, triage queue, and recent encounters' },
  '/patients': { title: 'Patient Directory', subtitle: 'Manage demographics, allergies, and electronic charts' },
  '/appointments': { title: 'Appointments & Queue', subtitle: 'Coordinate outpatient visits, telehealth, and triage' },
  '/notes': { title: 'Clinical SOAP Notes', subtitle: 'Document vitals, assessments, diagnoses, and lab orders' },
  '/prescriptions': { title: 'Medication Orders', subtitle: 'Prescribe, monitor active therapies, and manage refills' },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const meta =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/patients/')
      ? { title: 'Patient Electronic Chart', subtitle: 'Comprehensive longitudinal health record' }
      : { title: 'CareLink EHR', subtitle: 'Electronic Health Record System' });

  const initials = (user?.name || 'CL')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={21} />
          </div>
          <div>
            <div className="brand-title">CareLink EHR</div>
            <div className="brand-sub">Clinical Suite</div>
          </div>
        </div>

        <nav className="nav-links">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">
                {user?.role} {user?.specialty ? `• ${user.specialty}` : ''}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <h1 className="page-title">{meta.title}</h1>
            <p className="page-subtitle">{meta.subtitle}</p>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {new Date().toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}

