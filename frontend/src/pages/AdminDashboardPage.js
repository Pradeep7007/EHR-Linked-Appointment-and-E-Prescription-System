import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { ErrorAlert, LoadingState } from '../components/FeedbackStates';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Loading administration summary..." />;
  if (error) return <ErrorAlert message={error} />;

  const { stats, upcomingAppointments } = data;

  return (
    <div className="d-grid gap-3">
      <div className="cl-stat-strip">
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Active Doctors</div>
          <div className="cl-stat-value">{stats.totalDoctors}</div>
          <div className="cl-stat-note">Enabled physician accounts</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Active Staff</div>
          <div className="cl-stat-value">{stats.totalStaff}</div>
          <div className="cl-stat-note">Admissions & desk</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Inactive Accounts</div>
          <div className="cl-stat-value">{stats.inactiveAccounts}</div>
          <div className="cl-stat-note">Suspended staff or doctors</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Patients</div>
          <div className="cl-stat-value">{stats.totalPatients}</div>
          <div className="cl-stat-note">{stats.activeAppointments} open appointments</div>
        </div>
      </div>

      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="fw-semibold text-dark">Account Provisioning</div>
          <div className="small text-muted">
            Create, edit, activate, and deactivate staff and physician accounts.
          </div>
        </div>
        <Link to="/admin/users" className="btn btn-sm btn-carelink">
          Manage Staff & Doctors
        </Link>
      </div>

      <div className="cl-panel">
        <div className="cl-panel-header">
          <h2 className="cl-panel-title">Scheduled Appointments</h2>
          <Link to="/appointments" className="btn btn-sm btn-outline-secondary">
            View Full Schedule
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table cl-table table-hover align-middle">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Physician</th>
                <th>Scheduled</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcomingAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-muted py-3">
                    No appointments scheduled.
                  </td>
                </tr>
              ) : (
                upcomingAppointments.map((appt) => (
                  <tr key={appt._id}>
                    <td>
                      <Link to={`/patients/${appt.patient?._id}`} className="fw-semibold text-decoration-none text-dark">
                        {appt.patient?.firstName} {appt.patient?.lastName}
                      </Link>
                      <div className="small text-muted tabular-nums">{appt.patient?.mrn}</div>
                    </td>
                    <td>{appt.doctor?.name}</td>
                    <td className="tabular-nums small">{new Date(appt.scheduledAt).toLocaleString()}</td>
                    <td className="text-capitalize">{appt.type}</td>
                    <td>
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
