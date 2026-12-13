import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import ModalShell from '../components/ModalShell';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, ErrorAlert, LoadingState } from '../components/FeedbackStates';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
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
      setCancelTarget(null);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="d-grid gap-3">
      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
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
        <button
          type="button"
          className="btn btn-sm btn-carelink d-inline-flex align-items-center gap-1"
          onClick={() => setShowModal(true)}
        >
          <Plus size={15} /> Book Appointment
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingState message="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments found"
          description="No appointments match the selected filter."
        />
      ) : (
        <div className="cl-panel">
          <div className="table-responsive">
            <table className="table cl-table table-hover align-middle">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Patient</th>
                  <th>Physician & Room</th>
                  <th>Type & Reason</th>
                  <th>Status</th>
                  <th className="text-end">Workflow</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td className="small tabular-nums">
                      <strong>
                        {new Date(a.scheduledAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </strong>
                      <div className="text-muted">
                        {new Date(a.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (
                        {a.durationMinutes}m)
                      </div>
                    </td>
                    <td>
                      <Link to={`/patients/${a.patient?._id}`} className="fw-semibold text-decoration-none text-dark">
                        {a.patient?.firstName} {a.patient?.lastName}
                      </Link>
                      <div className="small text-muted tabular-nums">{a.patient?.mrn}</div>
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
                    <td className="text-end">
                      <div className="d-inline-flex gap-1 flex-wrap justify-content-end">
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
                            onClick={() => setCancelTarget(a)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <ModalShell title="Schedule Appointment" onClose={() => setShowModal(false)}>
          <form onSubmit={handleBook} className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Patient *</label>
              <select
                className="form-select"
                required
                value={form.patient}
                onChange={(e) => setForm({ ...form, patient: e.target.value })}
              >
                <option value="">Select a patient...</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.firstName} {p.lastName} ({p.mrn})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Attending Physician *</label>
              <select
                className="form-select"
                required
                value={form.doctor}
                onChange={(e) => setForm({ ...form, doctor: e.target.value })}
              >
                <option value="">Select physician...</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Date & Time *</label>
              <input
                type="datetime-local"
                className="form-control"
                required
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Visit Type</label>
              <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="consultation">Consultation</option>
                <option value="follow-up">Follow-Up</option>
                <option value="lab-review">Lab Review</option>
                <option value="telehealth">Telehealth</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Duration (minutes)</label>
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
              <label className="form-label small fw-semibold mb-1">Room / Virtual Link</label>
              <input className="form-control" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Reason for Visit *</label>
              <input
                className="form-control"
                required
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink">
                Confirm Appointment
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Appointment"
        message={`Cancel the scheduled appointment for ${cancelTarget?.patient?.firstName} ${cancelTarget?.patient?.lastName}?`}
        confirmLabel="Cancel Appointment"
        onConfirm={() => updateStatus(cancelTarget._id, 'cancelled')}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
