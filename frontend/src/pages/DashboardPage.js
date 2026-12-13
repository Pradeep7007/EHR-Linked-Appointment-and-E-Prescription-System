import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  FileText,
  Pill,
  Users,
  ArrowRight,
} from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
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

  if (loading) return <div className="card">Loading clinical overview...</div>;
  if (error) return <div className="alert-error">{error}</div>;

  const { stats, upcomingAppointments, recentNotes, criticalPatientsList } = data;

  return (
    <div>
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Total Patients</div>
            <div className="kpi-value">{stats.totalPatients}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered in EHR</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <Users size={20} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Critical / Inpatient</div>
            <div className="kpi-value">{stats.criticalPatients}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--danger)' }}>Requires active monitoring</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <AlertTriangle size={20} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Active Visits</div>
            <div className="kpi-value">{stats.activeAppointments}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Scheduled or in-progress</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Calendar size={20} />
          </div>
        </div>

        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Active Prescriptions</div>
            <div className="kpi-value">{stats.activePrescriptions}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{stats.totalNotes} SOAP notes filed</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <Pill size={20} />
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="toolbar" style={{ marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Upcoming & Active Appointments</h3>
            <Link to="/appointments" className="btn btn-secondary btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {upcomingAppointments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No upcoming appointments.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Time</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingAppointments.map((appt) => (
                    <tr key={appt._id}>
                      <td>
                        <Link to={`/patients/${appt.patient?._id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                          {appt.patient?.firstName} {appt.patient?.lastName}
                        </Link>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {appt.doctor?.name} • {appt.room}
                        </div>
                      </td>
                      <td>
                        {new Date(appt.scheduledAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{appt.type}</td>
                      <td><StatusBadge status={appt.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="toolbar" style={{ marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: '1.02rem' }}>Priority Watchlist (Critical & Inpatient)</h3>
            <Link to="/patients" className="btn btn-secondary btn-sm">
              All Patients <ArrowRight size={14} />
            </Link>
          </div>
          {criticalPatientsList.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No critical or inpatient cases currently.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {criticalPatientsList.map((p) => (
                <Link
                  key={p._id}
                  to={`/patients/${p._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    background: 'var(--surface-muted)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {p.firstName} {p.lastName}{' '}
                      <span style={{ fontWeight: 500, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        ({p.mrn})
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      Conditions: {p.chronicConditions?.join(', ') || 'None listed'}
                    </div>
                  </div>
                  <StatusBadge status={p.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="toolbar" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} color="var(--primary)" /> Recent Clinical Encounters
          </h3>
          <Link to="/notes" className="btn btn-secondary btn-sm">
            Open Notes <ArrowRight size={14} />
          </Link>
        </div>
        {recentNotes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No clinical notes recorded yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {recentNotes.map((note) => (
              <div
                key={note._id}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-muted)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <Link to={`/patients/${note.patient?._id}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {note.patient?.firstName} {note.patient?.lastName}
                    </Link>{' '}
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      • {note.chiefComplaint}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {note.doctor?.name} • {new Date(note.visitDate).toLocaleDateString()}
                  </span>
                </div>
                {note.soap?.assessment && (
                  <div style={{ marginTop: 6, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    <strong>Assessment:</strong> {note.soap.assessment}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

