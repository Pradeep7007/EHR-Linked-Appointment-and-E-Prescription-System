import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, X } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    patient: '',
    doctor: '',
    scheduledAt: '',
    durationMinutes: 30,
    type: 'consultation',
    room: 'Suite 101',
    reason: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const query = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const [appts, pts, docs] = await Promise.all([
        api.get(`/appointments${query}`),
        api.get('/patients'),
        api.get('/auth/doctors'),
      ]);
      setAppointments(appts);
      setPatients(pts);
      setDoctors(docs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/appointments', {
        ...form,
        durationMinutes: Number(form.durationMinutes),
        doctor: form.doctor || undefined,
      });
      setShowModal(false);
      setForm({
        patient: '',
        doctor: '',
        scheduledAt: '',
        durationMinutes: 30,
        type: 'consultation',
        room: 'Suite 101',
        reason: '',
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="d-grid gap-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex gap-1 flex-wrap">
          {['all', 'scheduled', 'checked-in', 'in-progress', 'completed', 'cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn-sm text-capitalize ${statusFilter === s ? 'btn-carelink' : 'btn-outline-secondary'}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-carelink d-inline-flex align-items-center gap-2" onClick={() => setShowModal(true)}>
          <CalendarPlus size={16} /> Book Appointment
        </button>
      </div>

      {error && <div className="alert alert-danger mb-0">{error}</div>}

      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Date & Time</th>
                <th>Patient</th>
                <th>Provider & Room</th>
                <th>Type & Reason</th>
                <th>Status</th>
                <th>Workflow</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-3">
                    Loading appointments...
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-muted py-3">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a._id}>
                    <td className="small">
                      <strong>
                        {new Date(a.scheduledAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </strong>
                      <div className="text-muted">
                        {new Date(a.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (
                        {a.durationMinutes}m)
                      </div>
                    </td>
                    <td>
                      <Link to={`/patients/${a.patient?._id}`} className="fw-bold text-carelink text-decoration-none">
                        {a.patient?.firstName} {a.patient?.lastName}
                      </Link>
                      <div className="small text-muted">{a.patient?.mrn}</div>
                    </td>
                    <td className="small">
                      <div>{a.doctor?.name}</div>
                      <div className="text-muted">{a.room}</div>
                    </td>
                    <td className="small">
                      <span className="text-capitalize fw-semibold">{a.type}</span>
                      <div className="text-secondary">{a.reason}</div>
                    </td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      <div className="d-flex gap-1 flex-wrap">
                        {a.status === 'scheduled' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => updateStatus(a._id, 'checked-in')}
                          >
                            Check In
                          </button>
                        )}
                        {a.status === 'checked-in' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-carelink"
                            onClick={() => updateStatus(a._id, 'in-progress')}
                          >
                            Start Visit
                          </button>
                        )}
                        {a.status === 'in-progress' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-carelink"
                            onClick={() => updateStatus(a._id, 'completed')}
                          >
                            Complete
                          </button>
                        )}
                        {['scheduled', 'checked-in'].includes(a.status) && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => updateStatus(a._id, 'cancelled')}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">Schedule Appointment</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleBook} className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold">Patient *</label>
                <select className="form-select" required value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}>
                  <option value="">Select a patient...</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.firstName} {p.lastName} ({p.mrn})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Attending Physician *</label>
                <select className="form-select" required value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })}>
                  <option value="">Select physician...</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.specialty})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Date & Time *</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  required
                  value={form.scheduledAt}
                  onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Visit Type</label>
                <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="consultation">Consultation</option>
                  <option value="follow-up">Follow-Up</option>
                  <option value="lab-review">Lab Review</option>
                  <option value="telehealth">Telehealth</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Duration (minutes)</label>
                <input
                  type="number"
                  className="form-control"
                  min={10}
                  max={240}
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Room / Virtual Link</label>
                <input className="form-control" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Reason for Visit *</label>
                <input
                  className="form-control"
                  required
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink">
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
