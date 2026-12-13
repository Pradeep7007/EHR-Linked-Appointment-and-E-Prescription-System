import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, Search, X } from 'lucide-react';
import { api } from '../api/client';

export default function ClinicalNotesPage() {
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
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search size={16} color="var(--text-muted)" />
          <input
            placeholder="Search notes by patient, complaint, assessment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FilePlus2 size={16} /> New SOAP Note
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="card">Loading clinical notes...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-muted)' }}>
          No clinical encounter notes match your search.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {filtered.map((n) => (
            <div key={n._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <Link to={`/patients/${n.patient?._id}`} style={{ fontWeight: 700, fontSize: '1.04rem', color: 'var(--primary)' }}>
                    {n.patient?.firstName} {n.patient?.lastName} ({n.patient?.mrn})
                  </Link>
                  <div style={{ fontWeight: 600, marginTop: 2 }}>{n.chiefComplaint}</div>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                  <div>{n.doctor?.name}</div>
                  <div>{new Date(n.visitDate).toLocaleString()}</div>
                </div>
              </div>

              {n.vitals && (
                <div className="vitals-grid">
                  {n.vitals.bpSystolic && (
                    <div className="vital-pill">
                      <span>BP</span>
                      <strong>
                        {n.vitals.bpSystolic}/{n.vitals.bpDiastolic}
                      </strong>
                    </div>
                  )}
                  {n.vitals.heartRate && (
                    <div className="vital-pill">
                      <span>HR</span>
                      <strong>{n.vitals.heartRate} bpm</strong>
                    </div>
                  )}
                  {n.vitals.temperatureF && (
                    <div className="vital-pill">
                      <span>Temp</span>
                      <strong>{n.vitals.temperatureF} °F</strong>
                    </div>
                  )}
                  {n.vitals.oxygenSaturation && (
                    <div className="vital-pill">
                      <span>SpO2</span>
                      <strong>{n.vitals.oxygenSaturation}%</strong>
                    </div>
                  )}
                </div>
              )}

              <div className="grid-2" style={{ fontSize: '0.87rem', marginTop: 8 }}>
                <div>
                  <strong>Subjective:</strong> {n.soap?.subjective || '—'}
                </div>
                <div>
                  <strong>Objective:</strong> {n.soap?.objective || '—'}
                </div>
                <div>
                  <strong>Assessment:</strong> {n.soap?.assessment || '—'}
                </div>
                <div>
                  <strong>Plan:</strong> {n.soap?.plan || '—'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Create Clinical SOAP Note</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="form-grid">
              <div className="field full">
                <label>Patient *</label>
                <select required value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })}>
                  <option value="">Select patient...</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.firstName} {p.lastName} ({p.mrn})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label>Chief Complaint *</label>
                <input
                  required
                  value={form.chiefComplaint}
                  onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
                />
              </div>
              <div className="field">
                <label>BP Systolic</label>
                <input type="number" value={form.bpSystolic} onChange={(e) => setForm({ ...form, bpSystolic: e.target.value })} />
              </div>
              <div className="field">
                <label>BP Diastolic</label>
                <input type="number" value={form.bpDiastolic} onChange={(e) => setForm({ ...form, bpDiastolic: e.target.value })} />
              </div>
              <div className="field">
                <label>Heart Rate (bpm)</label>
                <input type="number" value={form.heartRate} onChange={(e) => setForm({ ...form, heartRate: e.target.value })} />
              </div>
              <div className="field">
                <label>SpO2 (%)</label>
                <input
                  type="number"
                  value={form.oxygenSaturation}
                  onChange={(e) => setForm({ ...form, oxygenSaturation: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Subjective</label>
                <textarea rows={2} value={form.subjective} onChange={(e) => setForm({ ...form, subjective: e.target.value })} />
              </div>
              <div className="field full">
                <label>Objective</label>
                <textarea rows={2} value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} />
              </div>
              <div className="field full">
                <label>Assessment</label>
                <textarea rows={2} value={form.assessment} onChange={(e) => setForm({ ...form, assessment: e.target.value })} />
              </div>
              <div className="field full">
                <label>Plan</label>
                <textarea rows={2} value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} />
              </div>
              <div className="field full" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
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

