import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Calendar,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';

const ROLE_SECTIONS = {
  admin: [
    {
      heading: 'Overview',
      items: [{ to: '/admin', label: 'Administration', icon: LayoutDashboard, end: true }],
    },
    {
      heading: 'Workforce',
      items: [{ to: '/admin/users', label: 'Staff & Doctors', icon: UserCog }],
    },
    {
      heading: 'Hospital Records',
      items: [
        { to: '/patients', label: 'Patients', icon: Users },
        { to: '/appointments', label: 'Appointments', icon: Calendar },
        { to: '/notes', label: 'Clinical Notes', icon: FileText },
        { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
      ],
    },
  ],
  staff: [
    {
      heading: 'Operations',
      items: [{ to: '/staff', label: 'Desk Overview', icon: LayoutDashboard, end: true }],
    },
    {
      heading: 'Patient Intake',
      items: [
        { to: '/patients', label: 'Patients', icon: Users },
        { to: '/appointments', label: 'Appointments', icon: Calendar },
      ],
    },
    {
      heading: 'Clinical Reference',
      items: [
        { to: '/notes', label: 'Clinical Notes', icon: FileText },
        { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
      ],
    },
  ],
  doctor: [
    {
      heading: 'Clinical Desk',
      items: [{ to: '/doctor', label: 'Physician Overview', icon: LayoutDashboard, end: true }],
    },
    {
      heading: 'Care Delivery',
      items: [
        { to: '/patients', label: 'Patients', icon: Users },
        { to: '/appointments', label: 'Appointments', icon: Calendar },
        { to: '/notes', label: 'SOAP Notes', icon: FileText },
        { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
      ],
    },
  ],
  patient: [
    {
      heading: 'Patient Portal',
      items: [{ to: '/patient', label: 'My Health Record', icon: LayoutDashboard, end: true }],
    },
  ],
};

const PAGE_TITLES = {
  '/admin': { title: 'Administration', subtitle: 'Workforce status and daily clinical census' },
  '/admin/users': { title: 'Staff & Doctor Accounts', subtitle: 'Provision, edit, activate, or deactivate staff and physicians' },
  '/staff': { title: 'Staff Operations', subtitle: 'Admissions queue and patient onboarding' },
  '/doctor': { title: 'Physician Workspace', subtitle: 'Scheduled rounds, inpatient watchlist, and recent notes' },
  '/patient': { title: 'My Health Record', subtitle: 'Personal demographics, appointments, visit notes, and medications' },
  '/patients': { title: 'Patients', subtitle: 'Patient registry and electronic medical charts' },
  '/appointments': { title: 'Appointments', subtitle: 'Visit scheduling and check-in workflow' },
  '/notes': { title: 'Clinical Notes', subtitle: 'Encounter documentation, vitals, and lab orders' },
  '/prescriptions': { title: 'Prescriptions', subtitle: 'Medication orders and therapy status' },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sections = ROLE_SECTIONS[user?.role] || [];
  const meta =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/patients/')
      ? { title: 'Patient Chart', subtitle: 'Demographics, encounters, medications, and visit history' }
      : { title: 'CareLink', subtitle: 'Hospital Management System' });

  return (
    <div className="cl-shell">
      <div
        className={`cl-mobile-backdrop ${mobileOpen ? 'show' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`cl-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="cl-sidebar-brand d-flex align-items-center justify-content-between">
          <div>
            <div className="cl-brand-name">CareLink</div>
            <div className="cl-brand-sub">Hospital EHR</div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-light d-lg-none"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex-grow-1 overflow-y-auto pb-3" aria-label="Primary navigation">
          {sections.map((section) => (
            <div key={section.heading}>
              <div className="cl-nav-section">{section.heading}</div>
              {section.items.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={Boolean(end)}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => `cl-nav-link${isActive ? ' active' : ''}`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-3 border-top border-secondary border-opacity-25 small">
          <div className="text-white fw-semibold text-truncate">{user?.name}</div>
          <div className="text-light text-opacity-75 text-truncate" style={{ fontSize: '0.76rem' }}>
            {user?.department || user?.email}
          </div>
        </div>
      </aside>

      <div className="cl-main">
        <header className="cl-topbar">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-lg-none"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={17} />
            </button>
            <div className="min-w-0">
              <h1 className="h6 fw-bold mb-0 text-truncate">{meta.title}</h1>
              <div className="small text-muted text-truncate d-none d-sm-block" style={{ fontSize: '0.78rem' }}>
                {meta.subtitle}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3 flex-shrink-0">
            <div className="d-none d-md-flex align-items-center gap-2">
              <span className="small fw-medium text-dark">{user?.name}</span>
              <StatusBadge status={user?.role} />
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              onClick={logout}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="cl-content">{children}</main>
      </div>
    </div>
  );
}
