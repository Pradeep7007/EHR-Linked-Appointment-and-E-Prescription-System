import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, getDashboardPath, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminUsersPage from './pages/AdminUsersPage';
import StaffDashboardPage from './pages/StaffDashboardPage';
import DoctorDashboardPage from './pages/DoctorDashboardPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import PatientsPage from './pages/PatientsPage';
import PatientChartPage from './pages/PatientChartPage';
import AppointmentsPage from './pages/AppointmentsPage';
import ClinicalNotesPage from './pages/ClinicalNotesPage';
import PrescriptionsPage from './pages/PrescriptionsPage';

function RoleRoute({ allowedRoles, children }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }
  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center gap-2 text-secondary">
        <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
        <span className="small">Loading CareLink...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const homePath = getDashboardPath(user.role);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to={homePath} replace />} />
        <Route path="/login" element={<Navigate to={homePath} replace />} />

        <Route
          path="/admin"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RoleRoute allowedRoles={['admin']}>
              <AdminUsersPage />
            </RoleRoute>
          }
        />

        <Route
          path="/staff"
          element={
            <RoleRoute allowedRoles={['staff']}>
              <StaffDashboardPage />
            </RoleRoute>
          }
        />

        <Route
          path="/doctor"
          element={
            <RoleRoute allowedRoles={['doctor']}>
              <DoctorDashboardPage />
            </RoleRoute>
          }
        />

        <Route
          path="/patient"
          element={
            <RoleRoute allowedRoles={['patient']}>
              <PatientDashboardPage />
            </RoleRoute>
          }
        />

        <Route
          path="/patients"
          element={
            <RoleRoute allowedRoles={['admin', 'staff', 'doctor']}>
              <PatientsPage />
            </RoleRoute>
          }
        />
        <Route
          path="/patients/:id"
          element={
            <RoleRoute allowedRoles={['admin', 'staff', 'doctor']}>
              <PatientChartPage />
            </RoleRoute>
          }
        />
        <Route
          path="/appointments"
          element={
            <RoleRoute allowedRoles={['admin', 'staff', 'doctor']}>
              <AppointmentsPage />
            </RoleRoute>
          }
        />
        <Route
          path="/notes"
          element={
            <RoleRoute allowedRoles={['admin', 'staff', 'doctor']}>
              <ClinicalNotesPage />
            </RoleRoute>
          }
        />
        <Route
          path="/prescriptions"
          element={
            <RoleRoute allowedRoles={['admin', 'staff', 'doctor']}>
              <PrescriptionsPage />
            </RoleRoute>
          }
        />

        <Route path="*" element={<Navigate to={homePath} replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
