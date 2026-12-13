import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { ErrorAlert, LoadingState } from '../components/FeedbackStates';

export default function DoctorDashboardPage() {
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

  if (loading) return <LoadingState message="Loading physician workspace..." />;
  if (error) return <ErrorAlert message={error} />;

  const { stats, upcomingAppointments, recentNotes, criticalPatientsList } = data;

  return (
    <div className="d-grid gap-3">
      <div className="cl-stat-strip">
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Patients</div>
          <div className="cl-stat-value">{stats.totalPatients}</div>
          <div className="cl-stat-note">Total active charts</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Critical / Inpatient</div>
          <div className="cl-stat-value text-danger">{stats.criticalPatients}</div>
          <div className="cl-stat-note">Priority monitoring</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Active Visits</div>
          <div className="cl-stat-value">{stats.activeAppointments}</div>
          <div className="cl-stat-note">Scheduled & in-progress</div>
        </div>
        <div className="cl-stat-cell">
          <div className="cl-stat-label">Active Prescriptions</div>
          <div className="cl-stat-value">{stats.activePrescriptions}</div>
          <div className="cl-stat-note">{stats.totalNotes} SOAP notes filed</div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="cl-panel h-100">
            <div className="cl-panel-header">
              <h2 className="cl-panel-title">Upcoming & Active Appointments</h2>
              <Link to="/appointments" className="btn btn-sm btn-outline-secondary">
                View All
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table cl-table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Time</th>
                    <th>Room</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-muted py-3">
                        No upcoming appointments.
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
                        <td className="small tabular-nums">
                          {new Date(appt.scheduledAt).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="small">{appt.room}</td>
                        <td className="text-capitalize small">{appt.type}</td>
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

        <div className="col-lg-5">
          <div className="cl-panel h-100">
            <div className="cl-panel-header">
              <h2 className="cl-panel-title">Priority Watchlist</h2>
              <Link to="/patients" className="btn btn-sm btn-outline-secondary">
                All Patients
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table cl-table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Conditions</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {criticalPatientsList.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-muted py-3">
                        No critical or inpatient cases currently.
                      </td>
                    </tr>
                  ) : (
                    criticalPatientsList.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <Link to={`/patients/${p._id}`} className="fw-semibold text-decoration-none text-dark">
                            {p.firstName} {p.lastName}
                          </Link>
                          <div className="small text-muted tabular-nums">{p.mrn}</div>
                        </td>
                        <td className="small text-secondary">
                          {p.chronicConditions?.join(', ') || 'None listed'}
                        </td>
                        <td>
                          <StatusBadge status={p.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="cl-panel">
        <div className="cl-panel-header">
          <h2 className="cl-panel-title">Recent Clinical Encounters</h2>
          <Link to="/notes" className="btn btn-sm btn-outline-secondary">
            Open Notes
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table cl-table table-hover align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Patient</th>
                <th>Chief Complaint</th>
                <th>Assessment</th>
                <th>Author</th>
              </tr>
            </thead>
            <tbody>
              {recentNotes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-muted py-3">
                    No clinical notes recorded yet.
                  </td>
                </tr>
              ) : (
                recentNotes.map((note) => (
                  <tr key={note._id}>
                    <td className="small tabular-nums text-nowrap">
                      {new Date(note.visitDate).toLocaleDateString()}
                    </td>
                    <td>
                      <Link to={`/patients/${note.patient?._id}`} className="fw-semibold text-decoration-none text-dark">
                        {note.patient?.firstName} {note.patient?.lastName}
                      </Link>
                    </td>
                    <td className="small">{note.chiefComplaint}</td>
                    <td className="small text-secondary">{note.soap?.assessment || '—'}</td>
                    <td className="small text-nowrap">{note.doctor?.name}</td>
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
