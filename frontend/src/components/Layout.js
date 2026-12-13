import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Calendar,
  FileText,
  HeartPulse,
  LogOut,
  Pill,
  ShieldCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_NAV_ITEMS = {
  admin: [
    { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck, end: true },
    { to: '/admin/users', label: 'Staff & Doctors', icon: UserCog },
    { to: '/patients', label: 'Patient Directory', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/notes', label: 'SOAP Notes', icon: FileText },
    { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
  ],
  staff: [
    { to: '/staff', label: 'Staff Dashboard', icon: Activity, end: true },
    { to: '/patients', label: 'Patients & Intake', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/notes', label: 'Clinical Notes', icon: FileText },
    { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
  ],
  doctor: [
    { to: '/doctor', label: 'Doctor Dashboard', icon: Activity, end: true },
    { to: '/patients', label: 'Patients & Charts', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/notes', label: 'SOAP Notes & Vitals', icon: FileText },
    { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
  ],
  patient: [{ to: '/patient', label: 'My Health Portal', icon: HeartPulse, end: true }],
};

const PAGE_TITLES = {
  '/admin': { title: 'Hospital Administration', subtitle: 'Role governance, workforce census, and clinical oversight' },
  '/admin/users': { title: 'Staff & Doctor Accounts', subtitle: 'Create, update, activate, and deactivate clinical accounts' },
  '/staff': { title: 'Staff Operations Desk', subtitle: 'Patient account onboarding, demographics, and scheduling' },
  '/doctor': { title: 'Physician Clinical Workspace', subtitle: 'Patient rounds, priority watchlist, and recent encounters' },
  '/patient': { title: 'Patient Health Portal', subtitle: 'Your personal medical record, upcoming visits, and prescriptions' },
  '/patients': { title: 'Patient Directory', subtitle: 'Manage patient records, demographics, and portal access' },
  '/appointments': { title: 'Appointments & Queue', subtitle: 'Coordinate outpatient visits, telehealth, and triage' },
  '/notes': { title: 'Clinical SOAP Notes', subtitle: 'Structured encounter documentation, vitals, and lab orders' },
  '/prescriptions': { title: 'Medication Orders', subtitle: 'Active medications, instructions, and refill tracking' },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = ROLE_NAV_ITEMS[user?.role] || [];
  const meta =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/patients/')
      ? { title: 'Patient Electronic Chart', subtitle: 'Longitudinal medical record and encounter history' }
      : { title: 'CareLink EHR', subtitle: 'Hospital Management System' });

  const initials = (user?.name || 'CL')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom border-secondary border-opacity-25">
          <div className="brand-icon">
            <HeartPulse size={20} />
          </div>
          <div>
            <div className="fw-bold text-white">CareLink EHR</div>
            <div className="text-uppercase text-secondary" style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}>
              {user?.role} Portal
            </div>
          </div>
        </div>

        <nav className="nav flex-column gap-1 flex-grow-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="pt-3 border-top border-secondary border-opacity-25 d-flex flex-column gap-2">
          <div className="d-flex align-items-center gap-2 p-2 rounded bg-white bg-opacity-10">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
              style={{ width: 34, height: 34, backgroundColor: '#14b8a6', color: '#062825', fontSize: '0.85rem' }}
            >
              {initials}
            </div>
            <div className="overflow-hidden">
              <div className="text-white fw-semibold text-truncate" style={{ fontSize: '0.85rem' }}>
                {user?.name}
              </div>
              <div className="text-light text-opacity-75 text-capitalize text-truncate" style={{ fontSize: '0.74rem' }}>
                {user?.role}
                {user?.specialty ? ` • ${user.specialty}` : ''}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-outline-light btn-sm d-flex align-items-center justify-content-center gap-2" onClick={logout}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <header className="bg-white border-bottom px-4 py-3 d-flex align-items-center justify-content-between gap-3">
          <div>
            <h1 className="h4 mb-0 fw-bold">{meta.title}</h1>
            <p className="text-muted small mb-0">{meta.subtitle}</p>
          </div>
          <span className="text-muted small d-none d-md-inline">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </header>
        <main className="p-4 container-fluid" style={{ maxWidth: 1380 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
