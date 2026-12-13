import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ShieldCheck, Stethoscope, UserCog, Users } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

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

  if (loading) return <div className="card p-4">Loading hospital administration overview...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  const { stats, upcomingAppointments } = data;

  return (
    <div className="d-grid gap-4">
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="card h-100 shadow-sm border-0 p-3">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Active Doctors</div>
                <div className="fs-2 fw-bold mt-1">{stats.totalDoctors}</div>
                <div className="text-muted small">Attending physicians</div>
              </div>
              <div className="p-2 rounded bg-success bg-opacity-10 text-success">
                <Stethoscope size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card h-100 shadow-sm border-0 p-3">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Active Staff</div>
                <div className="fs-2 fw-bold mt-1">{stats.totalStaff}</div>
                <div className="text-muted small">Admissions & coordination</div>
              </div>
              <div className="p-2 rounded bg-primary bg-opacity-10 text-primary">
                <UserCog size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card h-100 shadow-sm border-0 p-3">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Inactive Accounts</div>
                <div className="fs-2 fw-bold mt-1">{stats.inactiveAccounts}</div>
                <div className="text-muted small">Deactivated staff/doctors</div>
              </div>
              <div className="p-2 rounded bg-warning bg-opacity-10 text-warning">
                <ShieldCheck size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card h-100 shadow-sm border-0 p-3">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Registered Patients</div>
                <div className="fs-2 fw-bold mt-1">{stats.totalPatients}</div>
                <div className="text-muted small">{stats.activeAppointments} active visits</div>
              </div>
              <div className="p-2 rounded bg-info bg-opacity-10 text-info">
                <Users size={22} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="h5 fw-bold mb-1">Workforce & Role Governance</h2>
            <p className="text-muted small mb-0">
              Only Administrators can provision, edit, activate, or deactivate Staff and Doctor accounts.
            </p>
          </div>
          <Link to="/admin/users" className="btn btn-carelink d-inline-flex align-items-center gap-2">
            Manage Staff & Doctor Accounts <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
          <h3 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
            <Calendar size={18} className="text-carelink" /> Hospital Appointment Snapshot
          </h3>
          <Link to="/appointments" className="btn btn-sm btn-outline-secondary">
            View Schedule
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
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
                      <Link to={`/patients/${appt.patient?._id}`} className="fw-semibold text-carelink text-decoration-none">
                        {appt.patient?.firstName} {appt.patient?.lastName}
                      </Link>
                    </td>
                    <td>{appt.doctor?.name}</td>
                    <td>{new Date(appt.scheduledAt).toLocaleString()}</td>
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

