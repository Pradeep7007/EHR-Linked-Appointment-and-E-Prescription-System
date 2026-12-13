import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Calendar, FileText, Pill, Users } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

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

  if (loading) return <div className="card p-4">Loading physician workspace...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  const { stats, upcomingAppointments, recentNotes, criticalPatientsList } = data;

  return (
    <div className="d-grid gap-4">
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="card shadow-sm border-0 p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Total Patients</div>
                <div className="fs-2 fw-bold mt-1">{stats.totalPatients}</div>
                <div className="text-muted small">Registered in EHR</div>
              </div>
              <div className="p-2 rounded bg-success bg-opacity-10 text-success">
                <Users size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card shadow-sm border-0 p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Critical / Inpatient</div>
                <div className="fs-2 fw-bold mt-1">{stats.criticalPatients}</div>
                <div className="text-danger small">Requires monitoring</div>
              </div>
              <div className="p-2 rounded bg-danger bg-opacity-10 text-danger">
                <AlertTriangle size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card shadow-sm border-0 p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Active Visits</div>
                <div className="fs-2 fw-bold mt-1">{stats.activeAppointments}</div>
                <div className="text-muted small">Scheduled or in-progress</div>
              </div>
              <div className="p-2 rounded bg-info bg-opacity-10 text-info">
                <Calendar size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card shadow-sm border-0 p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Active Rx</div>
                <div className="fs-2 fw-bold mt-1">{stats.activePrescriptions}</div>
                <div className="text-muted small">{stats.totalNotes} SOAP notes filed</div>
              </div>
              <div className="p-2 rounded bg-warning bg-opacity-10 text-warning">
                <Pill size={22} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h3 className="h6 fw-bold mb-0">Upcoming & Active Appointments</h3>
              <Link to="/appointments" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Patient</th>
                    <th>Time</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-muted py-3">
                        No upcoming appointments.
                      </td>
                    </tr>
                  ) : (
                    upcomingAppointments.map((appt) => (
                      <tr key={appt._id}>
                        <td>
                          <Link to={`/patients/${appt.patient?._id}`} className="fw-semibold text-carelink text-decoration-none">
                            {appt.patient?.firstName} {appt.patient?.lastName}
                          </Link>
                          <div className="small text-muted">
                            {appt.doctor?.name} • {appt.room}
                          </div>
                        </td>
                        <td className="small">
                          {new Date(appt.scheduledAt).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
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

        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h3 className="h6 fw-bold mb-0">Priority Watchlist</h3>
              <Link to="/patients" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1">
                All Patients <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card-body d-grid gap-2">
              {criticalPatientsList.length === 0 ? (
                <p className="text-muted small mb-0">No critical or inpatient cases currently.</p>
              ) : (
                criticalPatientsList.map((p) => (
                  <Link
                    key={p._id}
                    to={`/patients/${p._id}`}
                    className="d-flex align-items-center justify-content-between p-3 border rounded text-decoration-none text-dark bg-light"
                  >
                    <div>
                      <div className="fw-bold">
                        {p.firstName} {p.lastName} <span className="text-muted fw-normal small">({p.mrn})</span>
                      </div>
                      <div className="small text-muted">
                        Conditions: {p.chronicConditions?.join(', ') || 'None listed'}
                      </div>
                    </div>
                    <StatusBadge status={p.status} />
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h3 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
            <FileText size={18} className="text-carelink" /> Recent Clinical Encounters
          </h3>
          <Link to="/notes" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1">
            Open Notes <ArrowRight size={14} />
          </Link>
        </div>
        <div className="card-body d-grid gap-2">
          {recentNotes.length === 0 ? (
            <p className="text-muted small mb-0">No clinical notes recorded yet.</p>
          ) : (
            recentNotes.map((note) => (
              <div key={note._id} className="p-3 border rounded bg-light">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <Link to={`/patients/${note.patient?._id}`} className="fw-bold text-carelink text-decoration-none">
                      {note.patient?.firstName} {note.patient?.lastName}
                    </Link>
                    <span className="text-muted small"> • {note.chiefComplaint}</span>
                  </div>
                  <span className="small text-muted">
                    {note.doctor?.name} • {new Date(note.visitDate).toLocaleDateString()}
                  </span>
                </div>
                {note.soap?.assessment && (
                  <div className="small text-secondary mt-1">
                    <strong>Assessment:</strong> {note.soap.assessment}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

