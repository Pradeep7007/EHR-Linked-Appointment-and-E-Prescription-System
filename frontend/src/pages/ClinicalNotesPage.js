import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ModalShell from '../components/ModalShell';
import { EmptyState, ErrorAlert, LoadingState } from '../components/FeedbackStates';

export default function ClinicalNotesPage() {
  const { user } = useAuth();
  const canAuthor = user?.role === 'doctor' || user?.role === 'admin';
  const [notes, setNotes] = useState([]);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    patient: '',
    chiefComplaint: '',
    bpSystolic: '',
    bpDiastolic: '',
    heartRate: '',
    temperatureF: '',
    oxygenSaturation: '',
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [n, p] = await Promise.all([api.get('/notes'), api.get('/patients')]);
      setNotes(n);
      setPatients(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/notes', {
        patient: form.patient,
        chiefComplaint: form.chiefComplaint,
        vitals: {
          bpSystolic: form.bpSystolic ? Number(form.bpSystolic) : undefined,
          bpDiastolic: form.bpDiastolic ? Number(form.bpDiastolic) : undefined,
          heartRate: form.heartRate ? Number(form.heartRate) : undefined,
          temperatureF: form.temperatureF ? Number(form.temperatureF) : undefined,
          oxygenSaturation: form.oxygenSaturation ? Number(form.oxygenSaturation) : undefined,
        },
        soap: {
          subjective: form.subjective,
          objective: form.objective,
          assessment: form.assessment,
          plan: form.plan,
        },
      });
      setShowModal(false);
      setForm({
        patient: '',
        chiefComplaint: '',
        bpSystolic: '',
        bpDiastolic: '',
        heartRate: '',
        temperatureF: '',
        oxygenSaturation: '',
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
      });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = notes.filter((n) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const fullName = `${n.patient?.firstName || ''} ${n.patient?.lastName || ''}`.toLowerCase();
    return (
      fullName.includes(q) ||
      (n.chiefComplaint || '').toLowerCase().includes(q) ||
      (n.soap?.assessment || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="d-grid gap-3">
      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="input-group input-group-sm" style={{ width: 310 }}>
          <span className="input-group-text bg-white">
            <Search size={14} />
          </span>
          <input
            className="form-control"
            placeholder="Search by patient, complaint, assessment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canAuthor && (
          <button
            type="button"
            className="btn btn-sm btn-carelink d-inline-flex align-items-center gap-1"
            onClick={() => setShowModal(true)}
          >
            <Plus size={15} /> New SOAP Note
          </button>
        )}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingState message="Loading clinical notes..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No clinical notes found"
          description="No encounter notes match your current search."
        />
      ) : (
        <div className="d-grid gap-3">
          {filtered.map((n) => (
            <div key={n._id} className="cl-panel p-3">
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <div>
                  <Link to={`/patients/${n.patient?._id}`} className="fw-semibold text-decoration-none text-dark">
                    {n.patient?.firstName} {n.patient?.lastName}
                  </Link>
                  <span className="small text-muted ms-2 tabular-nums">({n.patient?.mrn})</span>
                  <div className="small fw-medium text-secondary mt-1">{n.chiefComplaint}</div>
                </div>
                <div className="small text-muted text-md-end tabular-nums">
                  <div>{n.doctor?.name}</div>
                  <div>{new Date(n.visitDate).toLocaleString()}</div>
                </div>
              </div>

              {n.vitals && (
                <div className="cl-vital-bar my-2">
                  {n.vitals.bpSystolic && (
                    <div className="cl-vital-item">
                      <div className="cl-vital-label">BP</div>
                      <div className="cl-vital-val">
                        {n.vitals.bpSystolic}/{n.vitals.bpDiastolic}
                      </div>
                    </div>
                  )}
                  {n.vitals.heartRate && (
                    <div className="cl-vital-item">
                      <div className="cl-vital-label">HR</div>
                      <div className="cl-vital-val">{n.vitals.heartRate} bpm</div>
                    </div>
                  )}
                  {n.vitals.temperatureF && (
                    <div className="cl-vital-item">
                      <div className="cl-vital-label">Temp</div>
                      <div className="cl-vital-val">{n.vitals.temperatureF} °F</div>
                    </div>
                  )}
                  {n.vitals.oxygenSaturation && (
                    <div className="cl-vital-item">
                      <div className="cl-vital-label">SpO2</div>
                      <div className="cl-vital-val">{n.vitals.oxygenSaturation}%</div>
                    </div>
                  )}
                </div>
              )}

              <div className="row g-2 small mt-1">
                <div className="col-md-6">
                  <strong>Subjective:</strong> {n.soap?.subjective || '—'}
                </div>
                <div className="col-md-6">
                  <strong>Objective:</strong> {n.soap?.objective || '—'}
                </div>
                <div className="col-md-6">
                  <strong>Assessment:</strong> {n.soap?.assessment || '—'}
                </div>
                <div className="col-md-6">
                  <strong>Plan:</strong> {n.soap?.plan || '—'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && canAuthor && (
        <ModalShell title="Create Clinical SOAP Note" onClose={() => setShowModal(false)} maxWidth={720}>
          <form onSubmit={handleCreate} className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Patient *</label>
              <select
                className="form-select"
                required
                value={form.patient}
                onChange={(e) => setForm({ ...form, patient: e.target.value })}
              >
                <option value="">Select patient...</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.firstName} {p.lastName} ({p.mrn})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Chief Complaint *</label>
              <input
                className="form-control"
                required
                value={form.chiefComplaint}
                onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
              />
            </div>
            <div className="col-12">
              <div className="cl-form-section">Vital Signs</div>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">BP Systolic</label>
              <input
                type="number"
                className="form-control"
                value={form.bpSystolic}
                onChange={(e) => setForm({ ...form, bpSystolic: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">BP Diastolic</label>
              <input
                type="number"
                className="form-control"
                value={form.bpDiastolic}
                onChange={(e) => setForm({ ...form, bpDiastolic: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">Heart Rate</label>
              <input
                type="number"
                className="form-control"
                value={form.heartRate}
                onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">SpO2 (%)</label>
              <input
                type="number"
                className="form-control"
                value={form.oxygenSaturation}
                onChange={(e) => setForm({ ...form, oxygenSaturation: e.target.value })}
              />
            </div>
            <div className="col-12">
              <div className="cl-form-section">Clinical Documentation</div>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Subjective</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.subjective}
                onChange={(e) => setForm({ ...form, subjective: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Objective</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.objective}
                onChange={(e) => setForm({ ...form, objective: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Assessment</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.assessment}
                onChange={(e) => setForm({ ...form, assessment: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Plan</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink">
                Save Note
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
