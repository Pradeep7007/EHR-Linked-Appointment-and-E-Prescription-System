import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, ClipboardList, UserPlus, Users } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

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

  if (loading) return <div className="card p-4">Loading staff operations dashboard...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  const { stats, upcomingAppointments } = data;

  return (
    <div className="d-grid gap-4">
      <div className="row g-3">
        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Registered Patients</div>
                <div className="fs-2 fw-bold mt-1">{stats.totalPatients}</div>
                <div className="text-muted small">Active EHR records</div>
              </div>
              <div className="p-2 rounded bg-primary bg-opacity-10 text-primary">
                <Users size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Active Visits</div>
                <div className="fs-2 fw-bold mt-1">{stats.activeAppointments}</div>
                <div className="text-muted small">Scheduled & checked-in</div>
              </div>
              <div className="p-2 rounded bg-info bg-opacity-10 text-info">
                <Calendar size={22} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-3 h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase text-muted small fw-bold">Available Doctors</div>
                <div className="fs-2 fw-bold mt-1">{stats.totalDoctors}</div>
                <div className="text-muted small">On clinical roster</div>
              </div>
              <div className="p-2 rounded bg-success bg-opacity-10 text-success">
                <ClipboardList size={22} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="h5 fw-bold mb-1">Patient Intake & Administrative Desk</h2>
            <p className="text-muted small mb-0">
              Create patient portal accounts, maintain patient demographics, and manage check-ins.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Link to="/patients" className="btn btn-carelink d-inline-flex align-items-center gap-2">
              <UserPlus size={16} /> Register / Manage Patients
            </Link>
            <Link to="/appointments" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2">
              Appointments <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h3 className="h6 fw-bold mb-0">Front Desk Appointment Queue</h3>
          <Link to="/appointments" className="btn btn-sm btn-outline-secondary">
            Manage Queue
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Patient</th>
                <th>Provider & Room</th>
                <th>Scheduled</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcomingAppointments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-muted py-3">
                    No appointments in queue.
                  </td>
                </tr>
              ) : (
                upcomingAppointments.map((appt) => (
                  <tr key={appt._id}>
                    <td>
                      <Link to={`/patients/${appt.patient?._id}`} className="fw-semibold text-carelink text-decoration-none">
                        {appt.patient?.firstName} {appt.patient?.lastName}
                      </Link>
                      <div className="small text-muted">{appt.patient?.mrn}</div>
                    </td>
                    <td>
                      <div>{appt.doctor?.name}</div>
                      <div className="small text-muted">{appt.room}</div>
                    </td>
                    <td>{new Date(appt.scheduledAt).toLocaleString()}</td>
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

