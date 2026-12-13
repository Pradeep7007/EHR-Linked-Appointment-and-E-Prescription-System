import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  FileText,
  Pill,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function PatientChartPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [tab, setTab] = useState('notes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showRxModal, setShowRxModal] = useState(false);

  const [noteForm, setNoteForm] = useState({
    chiefComplaint: '',
    bpSystolic: '',
    bpDiastolic: '',
    heartRate: '',
    temperatureF: '',
    oxygenSaturation: '',
    weightKg: '',
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
    diagnosisCode: '',
    diagnosisDesc: '',
    labTest: '',
  });

  const [rxForm, setRxForm] = useState({
    medicationName: '',
    dosage: '',
    frequency: '',
    route: 'Oral',
    durationDays: 30,
    refills: 1,
    instructions: '',
  });

  const loadChart = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get(`/patients/${id}`);
      setRecord(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadChart();
  }, [loadChart]);

  const handleStatusChange = async (newStatus) => {
    try {
      await api.put(`/patients/${id}`, { status: newStatus });
      loadChart();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeletePatient = async () => {
    if (!window.confirm('Delete this patient and all linked clinical records?')) return;
    try {
      await api.delete(`/patients/${id}`);
      navigate('/patients');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    try {
      await api.post('/notes', {
        patient: id,
        chiefComplaint: noteForm.chiefComplaint,
        vitals: {
          bpSystolic: noteForm.bpSystolic ? Number(noteForm.bpSystolic) : undefined,
          bpDiastolic: noteForm.bpDiastolic ? Number(noteForm.bpDiastolic) : undefined,
          heartRate: noteForm.heartRate ? Number(noteForm.heartRate) : undefined,
          temperatureF: noteForm.temperatureF ? Number(noteForm.temperatureF) : undefined,
          oxygenSaturation: noteForm.oxygenSaturation ? Number(noteForm.oxygenSaturation) : undefined,
          weightKg: noteForm.weightKg ? Number(noteForm.weightKg) : undefined,
        },
        soap: {
          subjective: noteForm.subjective,
          objective: noteForm.objective,
          assessment: noteForm.assessment,
          plan: noteForm.plan,
        },
        diagnoses: noteForm.diagnosisDesc
          ? [{ code: noteForm.diagnosisCode || 'R69', description: noteForm.diagnosisDesc }]
          : [],
        labOrders: noteForm.labTest ? [{ testName: noteForm.labTest, status: 'ordered' }] : [],
      });
      setShowNoteModal(false);
      setNoteForm({
        chiefComplaint: '',
        bpSystolic: '',
        bpDiastolic: '',
        heartRate: '',
        temperatureF: '',
        oxygenSaturation: '',
        weightKg: '',
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
        diagnosisCode: '',
        diagnosisDesc: '',
        labTest: '',
      });
      loadChart();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddRx = async (e) => {
    e.preventDefault();
    try {
      await api.post('/prescriptions', {
        ...rxForm,
        patient: id,
        durationDays: Number(rxForm.durationDays),
        refills: Number(rxForm.refills),
      });
      setShowRxModal(false);
      setRxForm({
        medicationName: '',
        dosage: '',
        frequency: '',
        route: 'Oral',
        durationDays: 30,
        refills: 1,
        instructions: '',
      });
      setTab('prescriptions');
      loadChart();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateRxStatus = async (rxId, status) => {
    try {
      await api.patch(`/prescriptions/${rxId}/status`, { status });
      loadChart();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="card">Loading patient electronic chart...</div>;
  if (error) return <div className="alert-error">{error}</div>;
  if (!record) return null;

  const { patient, notes, prescriptions, appointments } = record;
  const age = Math.floor((Date.now() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000));

  return (
    <div>
      <div className="toolbar">
        <Link to="/patients" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} /> Back to Patients
        </Link>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNoteModal(true)}>
            <Plus size={15} /> Add SOAP Note
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowRxModal(true)}>
            <Pill size={15} /> Write Prescription
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={handleDeletePatient}>
            <Trash2 size={15} /> Delete Chart
          </button>
        </div>
      </div>

      {/* Patient Banner */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0 }}>
                {patient.firstName} {patient.lastName}
              </h2>
              <span className="badge badge-slate">{patient.mrn}</span>
              <StatusBadge status={patient.status} />
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 6 }}>
              {age} yrs • {patient.gender} • Blood Group: <strong>{patient.bloodGroup}</strong> • Phone: {patient.phone}
              {patient.email ? ` • ${patient.email}` : ''}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 4 }}>
              Attending: <strong>{patient.assignedDoctor?.name || 'Unassigned'}</strong> • Insurance:{' '}
              {patient.insurance?.provider || 'Self-Pay'}{' '}
              {patient.insurance?.policyNumber ? `(${patient.insurance.policyNumber})` : ''}
            </div>
          </div>

          <div className="field" style={{ minWidth: 170 }}>
            <label>Update Care Status</label>
            <select value={patient.status} onChange={(e) => handleStatusChange(e.target.value)}>
              <option value="active">Active</option>
              <option value="outpatient">Outpatient</option>
              <option value="inpatient">Inpatient</option>
              <option value="critical">Critical</option>
              <option value="discharged">Discharged</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
            <AlertTriangle size={16} color="var(--danger)" />
            <strong>Allergies:</strong>
            {patient.allergies?.length ? (
              patient.allergies.map((a) => (
                <span key={a} className="badge badge-red">
                  {a}
                </span>
              ))
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>NKDA</span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', marginLeft: 12 }}>
            <strong>Chronic Conditions:</strong>
            {patient.chronicConditions?.length ? (
              patient.chronicConditions.map((c) => (
                <span key={c} className="badge badge-amber">
                  {c}
                </span>
              ))
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>None</span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>
          <FileText size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          SOAP Notes & Vitals ({notes.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'prescriptions' ? 'active' : ''}`}
          onClick={() => setTab('prescriptions')}
        >
          <Pill size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          Medications ({prescriptions.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'appointments' ? 'active' : ''}`}
          onClick={() => setTab('appointments')}
        >
          <Calendar size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          Visits ({appointments.length})
        </button>
      </div>

      {tab === 'notes' && (
        <div style={{ display: 'grid', gap: 16 }}>
          {notes.length === 0 ? (
            <div className="card" style={{ color: 'var(--text-muted)' }}>
              No clinical encounters recorded for this patient yet.
            </div>
          ) : (
            notes.map((n) => (
              <div key={n._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: '1.02rem' }}>{n.chiefComplaint}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {n.doctor?.name} ({n.doctor?.specialty || 'Clinician'}) •{' '}
                      {new Date(n.visitDate).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {n.diagnoses?.map((d, idx) => (
                      <span key={idx} className="badge badge-blue">
                        {d.code}: {d.description}
                      </span>
                    ))}
                  </div>
                </div>

                {n.vitals && (
                  <div className="vitals-grid">
                    {n.vitals.bpSystolic && (
                      <div className="vital-pill">
                        <span>Blood Pressure</span>
                        <strong>
                          {n.vitals.bpSystolic}/{n.vitals.bpDiastolic} mmHg
                        </strong>
                      </div>
                    )}
                    {n.vitals.heartRate && (
                      <div className="vital-pill">
                        <span>Heart Rate</span>
                        <strong>{n.vitals.heartRate} bpm</strong>
                      </div>
                    )}
                    {n.vitals.temperatureF && (
                      <div className="vital-pill">
                        <span>Temperature</span>
                        <strong>{n.vitals.temperatureF} °F</strong>
                      </div>
                    )}
                    {n.vitals.oxygenSaturation && (
                      <div className="vital-pill">
                        <span>SpO2</span>
                        <strong>{n.vitals.oxygenSaturation}%</strong>
                      </div>
                    )}
                    {n.vitals.weightKg && (
                      <div className="vital-pill">
                        <span>Weight</span>
                        <strong>{n.vitals.weightKg} kg</strong>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid-2" style={{ marginTop: 10, fontSize: '0.88rem' }}>
                  <div>
                    <strong>S (Subjective):</strong> {n.soap?.subjective || '—'}
                  </div>
                  <div>
                    <strong>O (Objective):</strong> {n.soap?.objective || '—'}
                  </div>
                  <div>
                    <strong>A (Assessment):</strong> {n.soap?.assessment || '—'}
                  </div>
                  <div>
                    <strong>P (Plan):</strong> {n.soap?.plan || '—'}
                  </div>
                </div>

                {n.labOrders?.length > 0 && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: '0.84rem' }}>
                    <strong>Lab / Diagnostic Orders:</strong>{' '}
                    {n.labOrders.map((l, idx) => (
                      <span key={idx} className="badge badge-slate" style={{ marginRight: 6 }}>
                        {l.testName} ({l.status}) {l.result ? `— ${l.result}` : ''}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Medication</th>
                  <th>Dosage & Route</th>
                  <th>Frequency</th>
                  <th>Duration / Refills</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                      No prescriptions on file.
                    </td>
                  </tr>
                ) : (
                  prescriptions.map((rx) => (
                    <tr key={rx._id}>
                      <td>
                        <strong>{rx.medicationName}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{rx.instructions}</div>
                      </td>
                      <td>
                        {rx.dosage} ({rx.route})
                      </td>
                      <td>{rx.frequency}</td>
                      <td>
                        {rx.durationDays} days • {rx.refills} refills
                      </td>
                      <td>
                        <StatusBadge status={rx.status} />
                      </td>
                      <td>
                        {rx.status === 'active' && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => updateRxStatus(rx._id, 'completed')}
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => updateRxStatus(rx._id, 'discontinued')}
                            >
                              Stop
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Doctor</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ color: 'var(--text-muted)' }}>
                      No appointments found.
                    </td>
                  </tr>
                ) : (
                  appointments.map((a) => (
                    <tr key={a._id}>
                      <td>{new Date(a.scheduledAt).toLocaleString()}</td>
                      <td>{a.doctor?.name}</td>
                      <td style={{ textTransform: 'capitalize' }}>{a.type}</td>
                      <td>{a.reason}</td>
                      <td>
                        <StatusBadge status={a.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add SOAP Note Modal */}
      {showNoteModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>New SOAP Encounter Note</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowNoteModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddNote} className="form-grid">
              <div className="field full">
                <label>Chief Complaint *</label>
                <input
                  required
                  placeholder="e.g., Persistent cough and mild fever for 3 days"
                  value={noteForm.chiefComplaint}
                  onChange={(e) => setNoteForm({ ...noteForm, chiefComplaint: e.target.value })}
                />
              </div>
              <div className="field">
                <label>BP Systolic (mmHg)</label>
                <input
                  type="number"
                  placeholder="120"
                  value={noteForm.bpSystolic}
                  onChange={(e) => setNoteForm({ ...noteForm, bpSystolic: e.target.value })}
                />
              </div>
              <div className="field">
                <label>BP Diastolic (mmHg)</label>
                <input
                  type="number"
                  placeholder="80"
                  value={noteForm.bpDiastolic}
                  onChange={(e) => setNoteForm({ ...noteForm, bpDiastolic: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Heart Rate (bpm)</label>
                <input
                  type="number"
                  placeholder="72"
                  value={noteForm.heartRate}
                  onChange={(e) => setNoteForm({ ...noteForm, heartRate: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Temperature (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="98.6"
                  value={noteForm.temperatureF}
                  onChange={(e) => setNoteForm({ ...noteForm, temperatureF: e.target.value })}
                />
              </div>
              <div className="field">
                <label>SpO2 (%)</label>
                <input
                  type="number"
                  placeholder="98"
                  value={noteForm.oxygenSaturation}
                  onChange={(e) => setNoteForm({ ...noteForm, oxygenSaturation: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="70"
                  value={noteForm.weightKg}
                  onChange={(e) => setNoteForm({ ...noteForm, weightKg: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Subjective</label>
                <textarea
                  rows={2}
                  value={noteForm.subjective}
                  onChange={(e) => setNoteForm({ ...noteForm, subjective: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Objective</label>
                <textarea
                  rows={2}
                  value={noteForm.objective}
                  onChange={(e) => setNoteForm({ ...noteForm, objective: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Assessment</label>
                <textarea
                  rows={2}
                  value={noteForm.assessment}
                  onChange={(e) => setNoteForm({ ...noteForm, assessment: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Plan</label>
                <textarea
                  rows={2}
                  value={noteForm.plan}
                  onChange={(e) => setNoteForm({ ...noteForm, plan: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Diagnosis Code (ICD-10)</label>
                <input
                  placeholder="J06.9"
                  value={noteForm.diagnosisCode}
                  onChange={(e) => setNoteForm({ ...noteForm, diagnosisCode: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Diagnosis Description</label>
                <input
                  placeholder="Acute upper respiratory infection"
                  value={noteForm.diagnosisDesc}
                  onChange={(e) => setNoteForm({ ...noteForm, diagnosisDesc: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Order Lab Test (optional)</label>
                <input
                  placeholder="e.g., Complete Blood Count (CBC)"
                  value={noteForm.labTest}
                  onChange={(e) => setNoteForm({ ...noteForm, labTest: e.target.value })}
                />
              </div>
              <div className="field full" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowNoteModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Sign & Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Write Prescription Modal */}
      {showRxModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Write E-Prescription</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowRxModal(false)}>
                <X size={16} />
              </button>
            </div>
            {patient.allergies?.length > 0 && (
              <div className="alert-error">
                <strong>Allergy Warning:</strong> Patient is allergic to {patient.allergies.join(', ')}
              </div>
            )}
            <form onSubmit={handleAddRx} className="form-grid">
              <div className="field full">
                <label>Medication Name *</label>
                <input
                  required
                  placeholder="Amoxicillin"
                  value={rxForm.medicationName}
                  onChange={(e) => setRxForm({ ...rxForm, medicationName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Dosage *</label>
                <input
                  required
                  placeholder="500 mg"
                  value={rxForm.dosage}
                  onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Route</label>
                <select value={rxForm.route} onChange={(e) => setRxForm({ ...rxForm, route: e.target.value })}>
                  {['Oral', 'IV', 'IM', 'Topical', 'Inhaled', 'Subcutaneous'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label>Frequency *</label>
                <input
                  required
                  placeholder="Every 8 hours with food"
                  value={rxForm.frequency}
                  onChange={(e) => setRxForm({ ...rxForm, frequency: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Duration (Days)</label>
                <input
                  type="number"
                  min={1}
                  value={rxForm.durationDays}
                  onChange={(e) => setRxForm({ ...rxForm, durationDays: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Refills</label>
                <input
                  type="number"
                  min={0}
                  value={rxForm.refills}
                  onChange={(e) => setRxForm({ ...rxForm, refills: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Patient Instructions</label>
                <textarea
                  rows={2}
                  value={rxForm.instructions}
                  onChange={(e) => setRxForm({ ...rxForm, instructions: e.target.value })}
                />
              </div>
              <div className="field full" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowRxModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Issue Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

