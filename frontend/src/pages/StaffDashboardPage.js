import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { ErrorAlert, LoadingState } from '../components/FeedbackStates';

export default function StaffDashboardPage() {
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

  if (loading) return <LoadingState message="Loading staff desk..." />;
  if (error) return <ErrorAlert message={error} />;

  const { stats, upcomingAppointments } = data;

  return (
    <div className="d-grid gap-3">
      <div className="cl-stat-strip">
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Registered Patients</div>
          <div className="cl-stat-value">{stats.totalPatients}</div>
          <div className="cl-stat-note">Total charts in system</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Active Visits</div>
          <div className="cl-stat-value">{stats.activeAppointments}</div>
          <div className="cl-stat-note">Scheduled & checked-in</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Available Physicians</div>
          <div className="cl-stat-value">{stats.totalDoctors}</div>
          <div className="cl-stat-note">Active clinical roster</div>
        </div>
      </div>

      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div className="fw-semibold text-dark">Admissions & Patient Records</div>
          <div className="small text-muted">
            Register patient portal accounts, maintain demographics, and coordinate check-ins.
          </div>
        </div>
        <div className="d-flex gap-2">
          <Link to="/patients" className="btn btn-sm btn-carelink">
            Register / Manage Patients
          </Link>
          <Link to="/appointments" className="btn btn-sm btn-outline-secondary">
            Manage Appointments
          </Link>
        </div>
      </div>

      <div className="cl-panel">
        <div className="cl-panel-header">
          <h2 className="cl-panel-title">Front Desk Appointment Queue</h2>
          <Link to="/appointments" className="btn btn-sm btn-outline-secondary">
            Open Queue
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table cl-table table-hover align-middle">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Physician</th>
                <th>Room</th>
                <th>Scheduled</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcomingAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-muted py-3">
                    No appointments in queue.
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
                    <td className="small">{appt.room}</td>
                    <td className="small tabular-nums">{new Date(appt.scheduledAt).toLocaleString()}</td>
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
