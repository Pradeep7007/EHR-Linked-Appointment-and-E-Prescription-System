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
    notes: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const query = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const [appts, pts, staff] = await Promise.all([
        api.get(`/appointments${query}`),
        api.get('/patients'),
        api.get('/auth/staff'),
      ]);
      setAppointments(appts);
      setPatients(pts);
      setDoctors(staff.filter((s) => s.role === 'doctor'));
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
        notes: '',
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
    <div>
      <div className="toolbar">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['all', 'scheduled', 'checked-in', 'in-progress', 'completed', 'cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatusFilter(s)}
              style={{ textTransform: 'capitalize' }}
            >
              {s}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <CalendarPlus size={16} /> Book Appointment
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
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
                  <td colSpan={6}>Loading appointments...</td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    No appointments found.
                  </td>
                </tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <strong>
                        {new Date(a.scheduledAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {new Date(a.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (
                        {a.durationMinutes}m)
                      </div>
                    </td>
                    <td>
                      <Link to={`/patients/${a.patient?._id}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {a.patient?.firstName} {a.patient?.lastName}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.patient?.mrn}</div>
                    </td>
                    <td>
                      <div>{a.doctor?.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.room}</div>
                    </td>
                    <td>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{a.type}</span>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{a.reason}</div>
                    </td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {a.status === 'scheduled' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => updateStatus(a._id, 'checked-in')}
                          >
                            Check In
                          </button>
                        )}
                        {a.status === 'checked-in' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => updateStatus(a._id, 'in-progress')}
                          >
                            Start Visit
                          </button>
                        )}
                        {a.status === 'in-progress' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => updateStatus(a._id, 'completed')}
                          >
                            Complete
                          </button>
                        )}
                        {['scheduled', 'checked-in'].includes(a.status) && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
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
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Schedule Appointment</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleBook} className="form-grid">
              <div className="field full">
                <label>Patient *</label>
                <select required value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}>
                  <option value="">Select a patient...</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.firstName} {p.lastName} ({p.mrn})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label>Attending Physician</label>
                <select value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })}>
                  <option value="">Assign to current clinician</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.specialty})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={form.scheduledAt}
                  onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Visit Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="consultation">Consultation</option>
                  <option value="follow-up">Follow-Up</option>
                  <option value="lab-review">Lab Review</option>
                  <option value="telehealth">Telehealth</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
              <div className="field">
                <label>Duration (minutes)</label>
                <input
                  type="number"
                  min={10}
                  max={240}
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Room / Virtual Link</label>
                <input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
              </div>
              <div className="field full">
                <label>Reason for Visit *</label>
                <input
                  required
                  placeholder="Annual wellness exam & medication check"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                />
              </div>
              <div className="field full" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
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

