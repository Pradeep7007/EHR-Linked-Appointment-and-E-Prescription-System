import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, Search, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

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
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="input-group" style={{ width: 320 }}>
          <span className="input-group-text bg-white">
            <Search size={16} />
          </span>
          <input
            className="form-control"
            placeholder="Search notes by patient, complaint..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canAuthor && (
          <button type="button" className="btn btn-carelink d-inline-flex align-items-center gap-2" onClick={() => setShowModal(true)}>
            <FilePlus2 size={16} /> New SOAP Note
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger mb-0">{error}</div>}

      {loading ? (
        <div className="card p-4">Loading clinical notes...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-4 text-muted">No clinical encounter notes match your search.</div>
      ) : (
        <div className="d-grid gap-3">
          {filtered.map((n) => (
            <div key={n._id} className="card shadow-sm border-0 p-3">
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <div>
                  <Link to={`/patients/${n.patient?._id}`} className="fw-bold text-carelink text-decoration-none">
                    {n.patient?.firstName} {n.patient?.lastName} ({n.patient?.mrn})
                  </Link>
                  <div className="fw-semibold">{n.chiefComplaint}</div>
                </div>
                <div className="small text-muted text-end">
                  <div>{n.doctor?.name}</div>
                  <div>{new Date(n.visitDate).toLocaleString()}</div>
                </div>
              </div>

              {n.vitals && (
                <div className="d-flex flex-wrap gap-2 my-2 small">
                  {n.vitals.bpSystolic && (
                    <span className="badge text-bg-light border">
                      BP: {n.vitals.bpSystolic}/{n.vitals.bpDiastolic}
                    </span>
                  )}
                  {n.vitals.heartRate && (
                    <span className="badge text-bg-light border">HR: {n.vitals.heartRate} bpm</span>
                  )}
                  {n.vitals.temperatureF && (
                    <span className="badge text-bg-light border">Temp: {n.vitals.temperatureF} °F</span>
                  )}
                  {n.vitals.oxygenSaturation && (
                    <span className="badge text-bg-light border">SpO2: {n.vitals.oxygenSaturation}%</span>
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
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">Create Clinical SOAP Note</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold">Patient *</label>
                <select className="form-select" required value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}>
                  <option value="">Select patient...</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.firstName} {p.lastName} ({p.mrn})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Chief Complaint *</label>
                <input
                  className="form-control"
                  required
                  value={form.chiefComplaint}
                  onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">BP Systolic</label>
                <input type="number" className="form-control" value={form.bpSystolic} onChange={(e) => setForm({ ...form, bpSystolic: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">BP Diastolic</label>
                <input type="number" className="form-control" value={form.bpDiastolic} onChange={(e) => setForm({ ...form, bpDiastolic: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Heart Rate</label>
                <input type="number" className="form-control" value={form.heartRate} onChange={(e) => setForm({ ...form, heartRate: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">SpO2 (%)</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.oxygenSaturation}
                  onChange={(e) => setForm({ ...form, oxygenSaturation: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Subjective</label>
                <textarea rows={2} className="form-control" value={form.subjective} onChange={(e) => setForm({ ...form, subjective: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Objective</label>
                <textarea rows={2} className="form-control" value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Assessment</label>
                <textarea rows={2} className="form-control" value={form.assessment} onChange={(e) => setForm({ ...form, assessment: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Plan</label>
                <textarea rows={2} className="form-control" value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink">
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
