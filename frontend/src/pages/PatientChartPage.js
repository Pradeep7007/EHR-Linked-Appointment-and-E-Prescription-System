import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Edit2,
  FileText,
  KeyRound,
  Pill,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function PatientChartPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isStaff = user?.role === 'staff';
  const isDoctorOrAdmin = user?.role === 'doctor' || user?.role === 'admin';
  const canDelete = user?.role === 'staff' || user?.role === 'admin';

  const [record, setRecord] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [tab, setTab] = useState('notes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showRxModal, setShowRxModal] = useState(false);
  const [showEditAdminModal, setShowEditAdminModal] = useState(false);
  const [showPortalModal, setShowPortalModal] = useState(false);

  const [adminForm, setAdminForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    insuranceProvider: '',
    insurancePolicy: '',
    emergencyName: '',
    emergencyPhone: '',
    assignedDoctor: '',
  });

  const [portalForm, setPortalForm] = useState({ email: '', password: '' });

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
      const p = data.patient;
      setAdminForm({
        firstName: p.firstName || '',
        lastName: p.lastName || '',
        phone: p.phone || '',
        email: p.email || '',
        address: p.address || '',
        insuranceProvider: p.insurance?.provider || '',
        insurancePolicy: p.insurance?.policyNumber || '',
        emergencyName: p.emergencyContact?.name || '',
        emergencyPhone: p.emergencyContact?.phone || '',
        assignedDoctor: p.assignedDoctor?._id || '',
      });
      setPortalForm({ email: p.email || '', password: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadChart();
    api
      .get('/auth/doctors')
      .then(setDoctors)
      .catch(() => {});
  }, [loadChart]);

  const handleStatusChange = async (newStatus) => {
    try {
      await api.put(`/patients/${id}`, { status: newStatus });
      loadChart();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveAdminInfo = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.put(`/patients/${id}`, {
        firstName: adminForm.firstName,
        lastName: adminForm.lastName,
        phone: adminForm.phone,
        email: adminForm.email,
        address: adminForm.address,
        assignedDoctor: adminForm.assignedDoctor || null,
        insurance: {
          provider: adminForm.insuranceProvider,
          policyNumber: adminForm.insurancePolicy,
        },
        emergencyContact: {
          name: adminForm.emergencyName,
          phone: adminForm.emergencyPhone,
        },
      });
      setShowEditAdminModal(false);
      loadChart();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreatePortalAccount = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/patients/${id}/account`, portalForm);
      setShowPortalModal(false);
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

  if (loading) return <div className="card p-4">Loading patient electronic chart...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!record) return null;

  const { patient, notes, prescriptions, appointments } = record;
  const age = Math.floor((Date.now() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000));

  return (
    <div className="d-grid gap-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <Link to="/patients" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1">
          <ArrowLeft size={15} /> Back to Patients
        </Link>
        <div className="d-flex flex-wrap gap-2">
          {isStaff && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-carelink d-inline-flex align-items-center gap-1"
                onClick={() => setShowEditAdminModal(true)}
              >
                <Edit2 size={15} /> Edit Administrative Info
              </button>
              {!patient.userAccount && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                  onClick={() => setShowPortalModal(true)}
                >
                  <KeyRound size={15} /> Create Portal Account
                </button>
              )}
            </>
          )}
          {isDoctorOrAdmin && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-carelink d-inline-flex align-items-center gap-1"
                onClick={() => setShowNoteModal(true)}
              >
                <Plus size={15} /> Add SOAP Note
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                onClick={() => setShowRxModal(true)}
              >
                <Pill size={15} /> Write Prescription
              </button>
            </>
          )}
          {canDelete && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
              onClick={handleDeletePatient}
            >
              <Trash2 size={15} /> Delete Chart
            </button>
          )}
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <div className="d-flex justify-content-between flex-wrap gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h2 className="h4 fw-bold mb-0">
                  {patient.firstName} {patient.lastName}
                </h2>
                <span className="badge text-bg-secondary">{patient.mrn}</span>
                <StatusBadge status={patient.status} />
                {patient.userAccount ? (
                  <span className="badge text-bg-success">Portal Login Active</span>
                ) : (
                  <span className="badge text-bg-light border text-dark">No Portal Login</span>
                )}
              </div>
              <div className="text-secondary small mt-2">
                {age} yrs • {patient.gender} • Blood Group: <strong>{patient.bloodGroup}</strong> • Phone: {patient.phone}
                {patient.email ? ` • ${patient.email}` : ''}
              </div>
              <div className="text-muted small mt-1">
                Attending: <strong>{patient.assignedDoctor?.name || 'Unassigned'}</strong> • Insurance:{' '}
                {patient.insurance?.provider || 'Self-Pay'}{' '}
                {patient.insurance?.policyNumber ? `(${patient.insurance.policyNumber})` : ''}
              </div>
            </div>

            {(isStaff || user?.role === 'doctor') && (
              <div style={{ minWidth: 180 }}>
                <label className="form-label small fw-semibold mb-1">Update Care Status</label>
                <select
                  className="form-select form-select-sm"
                  value={patient.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="outpatient">Outpatient</option>
                  <option value="inpatient">Inpatient</option>
                  <option value="critical">Critical</option>
                  <option value="discharged">Discharged</option>
                </select>
              </div>
            )}
          </div>

          <div className="d-flex flex-wrap gap-3 mt-3 pt-3 border-top small">
            <div className="d-flex align-items-center gap-2">
              <AlertTriangle size={16} className="text-danger" />
              <strong>Allergies:</strong>
              {patient.allergies?.length ? (
                patient.allergies.map((a) => (
                  <span key={a} className="badge text-bg-danger">
                    {a}
                  </span>
                ))
              ) : (
                <span className="text-muted">NKDA</span>
              )}
            </div>
            <div className="d-flex align-items-center gap-2">
              <strong>Chronic Conditions:</strong>
              {patient.chronicConditions?.length ? (
                patient.chronicConditions.map((c) => (
                  <span key={c} className="badge text-bg-warning">
                    {c}
                  </span>
                ))
              ) : (
                <span className="text-muted">None</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <ul className="nav nav-tabs">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'notes' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('notes')}
          >
            <FileText size={15} className="me-1" /> SOAP Notes & Vitals ({notes.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'prescriptions' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('prescriptions')}
          >
            <Pill size={15} className="me-1" /> Medications ({prescriptions.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'appointments' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('appointments')}
          >
            <Calendar size={15} className="me-1" /> Visits ({appointments.length})
          </button>
        </li>
      </ul>

      {tab === 'notes' && (
        <div className="d-grid gap-3">
          {notes.length === 0 ? (
            <div className="card p-4 text-muted">No clinical encounters recorded for this patient yet.</div>
          ) : (
            notes.map((n) => (
              <div key={n._id} className="card shadow-sm border-0 p-3">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <strong className="fs-6">{n.chiefComplaint}</strong>
                    <div className="small text-muted">
                      {n.doctor?.name} ({n.doctor?.specialty || 'Clinician'}) • {new Date(n.visitDate).toLocaleString()}
                    </div>
                  </div>
                  <div className="d-flex gap-1 flex-wrap">
                    {n.diagnoses?.map((d, idx) => (
                      <span key={idx} className="badge text-bg-info">
                        {d.code}: {d.description}
                      </span>
                    ))}
                  </div>
                </div>

                {n.vitals && (
                  <div className="d-flex flex-wrap gap-2 my-2 small">
                    {n.vitals.bpSystolic && (
                      <span className="badge text-bg-light border">
                        BP: {n.vitals.bpSystolic}/{n.vitals.bpDiastolic} mmHg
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
                    {n.vitals.weightKg && (
                      <span className="badge text-bg-light border">Weight: {n.vitals.weightKg} kg</span>
                    )}
                  </div>
                )}

                <div className="row g-2 small mt-1">
                  <div className="col-md-6">
                    <strong>S (Subjective):</strong> {n.soap?.subjective || '—'}
                  </div>
                  <div className="col-md-6">
                    <strong>O (Objective):</strong> {n.soap?.objective || '—'}
                  </div>
                  <div className="col-md-6">
                    <strong>A (Assessment):</strong> {n.soap?.assessment || '—'}
                  </div>
                  <div className="col-md-6">
                    <strong>P (Plan):</strong> {n.soap?.plan || '—'}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Medication</th>
                  <th>Dosage & Route</th>
                  <th>Frequency</th>
                  <th>Duration / Refills</th>
                  <th>Status</th>
                  {isDoctorOrAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {prescriptions.length === 0 ? (
                  <tr>
                    <td colSpan={isDoctorOrAdmin ? 6 : 5} className="text-muted py-3">
                      No prescriptions on file.
                    </td>
                  </tr>
                ) : (
                  prescriptions.map((rx) => (
                    <tr key={rx._id}>
                      <td>
                        <strong>{rx.medicationName}</strong>
                        <div className="small text-muted">{rx.instructions}</div>
                      </td>
                      <td className="small">
                        {rx.dosage} ({rx.route})
                      </td>
                      <td className="small">{rx.frequency}</td>
                      <td className="small">
                        {rx.durationDays} days • {rx.refills} refills
                      </td>
                      <td>
                        <StatusBadge status={rx.status} />
                      </td>
                      {isDoctorOrAdmin && (
                        <td>
                          {rx.status === 'active' && (
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => updateRxStatus(rx._id, 'completed')}
                              >
                                Complete
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => updateRxStatus(rx._id, 'discontinued')}
                              >
                                Stop
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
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
                    <td colSpan={5} className="text-muted py-3">
                      No appointments found.
                    </td>
                  </tr>
                ) : (
                  appointments.map((a) => (
                    <tr key={a._id}>
                      <td className="small">{new Date(a.scheduledAt).toLocaleString()}</td>
                      <td>{a.doctor?.name}</td>
                      <td className="text-capitalize small">{a.type}</td>
                      <td className="small">{a.reason}</td>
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

      {showEditAdminModal && isStaff && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">Update Patient Administrative Information</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowEditAdminModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveAdminInfo} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">First Name *</label>
                <input
                  className="form-control"
                  required
                  value={adminForm.firstName}
                  onChange={(e) => setAdminForm({ ...adminForm, firstName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Last Name *</label>
                <input
                  className="form-control"
                  required
                  value={adminForm.lastName}
                  onChange={(e) => setAdminForm({ ...adminForm, lastName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone *</label>
                <input
                  className="form-control"
                  required
                  value={adminForm.phone}
                  onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={adminForm.email}
                  onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Address</label>
                <input
                  className="form-control"
                  value={adminForm.address}
                  onChange={(e) => setAdminForm({ ...adminForm, address: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Assigned Physician</label>
                <select
                  className="form-select"
                  value={adminForm.assignedDoctor}
                  onChange={(e) => setAdminForm({ ...adminForm, assignedDoctor: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.specialty})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Insurance Provider</label>
                <input
                  className="form-control"
                  value={adminForm.insuranceProvider}
                  onChange={(e) => setAdminForm({ ...adminForm, insuranceProvider: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Policy Number</label>
                <input
                  className="form-control"
                  value={adminForm.insurancePolicy}
                  onChange={(e) => setAdminForm({ ...adminForm, insurancePolicy: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Emergency Contact Name</label>
                <input
                  className="form-control"
                  value={adminForm.emergencyName}
                  onChange={(e) => setAdminForm({ ...adminForm, emergencyName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Emergency Contact Phone</label>
                <input
                  className="form-control"
                  value={adminForm.emergencyPhone}
                  onChange={(e) => setAdminForm({ ...adminForm, emergencyPhone: e.target.value })}
                />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowEditAdminModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink">
                  Save Administrative Info
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPortalModal && isStaff && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel" style={{ maxWidth: 480 }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">Create Patient Portal Login</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowPortalModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreatePortalAccount} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-semibold">Patient Email *</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={portalForm.email}
                  onChange={(e) => setPortalForm({ ...portalForm, email: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Initial Password *</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  value={portalForm.password}
                  onChange={(e) => setPortalForm({ ...portalForm, password: e.target.value })}
                />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPortalModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink">
                  Create Patient Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNoteModal && isDoctorOrAdmin && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">New SOAP Encounter Note</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowNoteModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddNote} className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold">Chief Complaint *</label>
                <input
                  className="form-control"
                  required
                  value={noteForm.chiefComplaint}
                  onChange={(e) => setNoteForm({ ...noteForm, chiefComplaint: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">BP Systolic</label>
                <input
                  type="number"
                  className="form-control"
                  value={noteForm.bpSystolic}
                  onChange={(e) => setNoteForm({ ...noteForm, bpSystolic: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">BP Diastolic</label>
                <input
                  type="number"
                  className="form-control"
                  value={noteForm.bpDiastolic}
                  onChange={(e) => setNoteForm({ ...noteForm, bpDiastolic: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Heart Rate</label>
                <input
                  type="number"
                  className="form-control"
                  value={noteForm.heartRate}
                  onChange={(e) => setNoteForm({ ...noteForm, heartRate: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Temp (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-control"
                  value={noteForm.temperatureF}
                  onChange={(e) => setNoteForm({ ...noteForm, temperatureF: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">SpO2 (%)</label>
                <input
                  type="number"
                  className="form-control"
                  value={noteForm.oxygenSaturation}
                  onChange={(e) => setNoteForm({ ...noteForm, oxygenSaturation: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-control"
                  value={noteForm.weightKg}
                  onChange={(e) => setNoteForm({ ...noteForm, weightKg: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Subjective</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={noteForm.subjective}
                  onChange={(e) => setNoteForm({ ...noteForm, subjective: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Objective</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={noteForm.objective}
                  onChange={(e) => setNoteForm({ ...noteForm, objective: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Assessment</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={noteForm.assessment}
                  onChange={(e) => setNoteForm({ ...noteForm, assessment: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Plan</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={noteForm.plan}
                  onChange={(e) => setNoteForm({ ...noteForm, plan: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Diagnosis Code</label>
                <input
                  className="form-control"
                  value={noteForm.diagnosisCode}
                  onChange={(e) => setNoteForm({ ...noteForm, diagnosisCode: e.target.value })}
                />
              </div>
              <div className="col-md-8">
                <label className="form-label small fw-semibold">Diagnosis Description</label>
                <input
                  className="form-control"
                  value={noteForm.diagnosisDesc}
                  onChange={(e) => setNoteForm({ ...noteForm, diagnosisDesc: e.target.value })}
                />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowNoteModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink">
                  Sign & Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRxModal && isDoctorOrAdmin && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">Write E-Prescription</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowRxModal(false)}>
                <X size={16} />
              </button>
            </div>
            {patient.allergies?.length > 0 && (
              <div className="alert alert-danger small">
                <strong>Allergy Warning:</strong> Patient is allergic to {patient.allergies.join(', ')}
              </div>
            )}
            <form onSubmit={handleAddRx} className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold">Medication Name *</label>
                <input
                  className="form-control"
                  required
                  value={rxForm.medicationName}
                  onChange={(e) => setRxForm({ ...rxForm, medicationName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Dosage *</label>
                <input
                  className="form-control"
                  required
                  value={rxForm.dosage}
                  onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Route</label>
                <select className="form-select" value={rxForm.route} onChange={(e) => setRxForm({ ...rxForm, route: e.target.value })}>
                  {['Oral', 'IV', 'IM', 'Topical', 'Inhaled', 'Subcutaneous'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Frequency *</label>
                <input
                  className="form-control"
                  required
                  value={rxForm.frequency}
                  onChange={(e) => setRxForm({ ...rxForm, frequency: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Duration (Days)</label>
                <input
                  type="number"
                  className="form-control"
                  min={1}
                  value={rxForm.durationDays}
                  onChange={(e) => setRxForm({ ...rxForm, durationDays: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Refills</label>
                <input
                  type="number"
                  className="form-control"
                  min={0}
                  value={rxForm.refills}
                  onChange={(e) => setRxForm({ ...rxForm, refills: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Instructions</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={rxForm.instructions}
                  onChange={(e) => setRxForm({ ...rxForm, instructions: e.target.value })}
                />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowRxModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink">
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
