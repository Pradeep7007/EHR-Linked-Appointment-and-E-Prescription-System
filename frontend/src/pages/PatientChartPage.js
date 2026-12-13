import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ModalShell from '../components/ModalShell';
import ConfirmDialog from '../components/ConfirmDialog';
import { ErrorAlert, LoadingState } from '../components/FeedbackStates';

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
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
    setDeleting(true);
    try {
      await api.delete(`/patients/${id}`);
      navigate('/patients');
    } catch (err) {
      setError(err.message);
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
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

  if (loading) return <LoadingState message="Loading patient electronic chart..." />;
  if (error && !record) return <ErrorAlert message={error} />;
  if (!record) return null;

  const { patient, notes, prescriptions, appointments } = record;
  const age = Math.floor((Date.now() - new Date(patient.dateOfBirth).getTime()) / (365.25 * 24 * 3600 * 1000));

  return (
    <div className="d-grid gap-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <Link to="/patients" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1">
          <ArrowLeft size={14} /> Patients
        </Link>
        <div className="d-flex flex-wrap gap-2">
          {isStaff && (
            <>
              <button type="button" className="btn btn-sm btn-carelink" onClick={() => setShowEditAdminModal(true)}>
                Edit Administrative Info
              </button>
              {!patient.userAccount && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setShowPortalModal(true)}
                >
                  Create Portal Account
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
                <Plus size={14} /> Add SOAP Note
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setShowRxModal(true)}
              >
                Write Prescription
              </button>
            </>
          )}
          {canDelete && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => setConfirmDeleteOpen(true)}
            >
              Delete Chart
            </button>
          )}
        </div>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      <div className="cl-panel p-3">
        <div className="d-flex justify-content-between flex-wrap gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 className="h5 fw-bold mb-0">
                {patient.firstName} {patient.lastName}
              </h2>
              <span className="cl-badge cl-badge-neutral tabular-nums">{patient.mrn}</span>
              <StatusBadge status={patient.status} />
              {patient.userAccount ? (
                <span className="cl-badge cl-badge-success">Portal Enabled</span>
              ) : (
                <span className="cl-badge cl-badge-neutral">No Portal Login</span>
              )}
            </div>
            <div className="text-secondary small mt-2 tabular-nums">
              {age} yrs • {patient.gender} • Blood Group: <strong>{patient.bloodGroup}</strong> • {patient.phone}
              {patient.email ? ` • ${patient.email}` : ''}
            </div>
            <div className="text-muted small mt-1">
              Attending: <strong>{patient.assignedDoctor?.name || 'Unassigned'}</strong> • Insurance:{' '}
              {patient.insurance?.provider || 'Self-Pay'}{' '}
              {patient.insurance?.policyNumber ? `(${patient.insurance.policyNumber})` : ''}
            </div>
          </div>

          {(isStaff || user?.role === 'doctor') && (
            <div style={{ minWidth: 170 }}>
              <label className="form-label small fw-semibold mb-1">Care Status</label>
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
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <strong>Allergies:</strong>
            {patient.allergies?.length ? (
              patient.allergies.map((a) => (
                <span key={a} className="cl-badge cl-badge-danger">
                  {a}
                </span>
              ))
            ) : (
              <span className="text-muted">NKDA</span>
            )}
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <strong>Chronic Conditions:</strong>
            {patient.chronicConditions?.length ? (
              patient.chronicConditions.map((c) => (
                <span key={c} className="cl-badge cl-badge-warning">
                  {c}
                </span>
              ))
            ) : (
              <span className="text-muted">None</span>
            )}
          </div>
        </div>
      </div>

      <ul className="nav cl-tabs">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'notes' ? 'active' : ''}`}
            onClick={() => setTab('notes')}
          >
            SOAP Notes & Vitals ({notes.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'prescriptions' ? 'active' : ''}`}
            onClick={() => setTab('prescriptions')}
          >
            Medications ({prescriptions.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'appointments' ? 'active' : ''}`}
            onClick={() => setTab('appointments')}
          >
            Visits ({appointments.length})
          </button>
        </li>
      </ul>

      {tab === 'notes' && (
        <div className="d-grid gap-3">
          {notes.length === 0 ? (
            <div className="cl-panel p-4 text-muted small">No clinical encounters recorded for this patient.</div>
          ) : (
            notes.map((n) => (
              <div key={n._id} className="cl-panel p-3">
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <div className="fw-semibold text-dark">{n.chiefComplaint}</div>
                    <div className="small text-muted tabular-nums">
                      {n.doctor?.name} ({n.doctor?.specialty || 'Clinician'}) • {new Date(n.visitDate).toLocaleString()}
                    </div>
                  </div>
                  <div className="d-flex gap-1 flex-wrap align-items-start">
                    {n.diagnoses?.map((d, idx) => (
                      <span key={idx} className="cl-badge cl-badge-info">
                        {d.code}: {d.description}
                      </span>
                    ))}
                  </div>
                </div>

                {n.vitals && (
                  <div className="cl-vital-bar my-2">
                    {n.vitals.bpSystolic && (
                      <div className="cl-vital-item">
                        <div className="cl-vital-label">BP</div>
                        <div className="cl-vital-val">
                          {n.vitals.bpSystolic}/{n.vitals.bpDiastolic} mmHg
                        </div>
                      </div>
                    )}
                    {n.vitals.heartRate && (
                      <div className="cl-vital-item">
                        <div className="cl-vital-label">Heart Rate</div>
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
                    {n.vitals.weightKg && (
                      <div className="cl-vital-item">
                        <div className="cl-vital-label">Weight</div>
                        <div className="cl-vital-val">{n.vitals.weightKg} kg</div>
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
            ))
          )}
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="cl-panel">
          <div className="table-responsive">
            <table className="table cl-table align-middle">
              <thead>
                <tr>
                  <th>Medication</th>
                  <th>Dosage & Route</th>
                  <th>Frequency</th>
                  <th>Duration / Refills</th>
                  <th>Status</th>
                  {isDoctorOrAdmin && <th className="text-end">Actions</th>}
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
                        <div className="fw-semibold">{rx.medicationName}</div>
                        <div className="small text-muted">{rx.instructions}</div>
                      </td>
                      <td className="small">
                        {rx.dosage} ({rx.route})
                      </td>
                      <td className="small">{rx.frequency}</td>
                      <td className="small tabular-nums">
                        {rx.durationDays} days • {rx.refills} refills
                      </td>
                      <td>
                        <StatusBadge status={rx.status} />
                      </td>
                      {isDoctorOrAdmin && (
                        <td className="text-end">
                          {rx.status === 'active' && (
                            <div className="d-inline-flex gap-2">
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
        <div className="cl-panel">
          <div className="table-responsive">
            <table className="table cl-table align-middle">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Physician</th>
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
                      <td className="small tabular-nums">{new Date(a.scheduledAt).toLocaleString()}</td>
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
        <ModalShell title="Update Patient Administrative Information" onClose={() => setShowEditAdminModal(false)}>
          <form onSubmit={handleSaveAdminInfo} className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">First Name *</label>
              <input
                className="form-control"
                required
                value={adminForm.firstName}
                onChange={(e) => setAdminForm({ ...adminForm, firstName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Last Name *</label>
              <input
                className="form-control"
                required
                value={adminForm.lastName}
                onChange={(e) => setAdminForm({ ...adminForm, lastName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Phone *</label>
              <input
                className="form-control"
                required
                value={adminForm.phone}
                onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Email</label>
              <input
                type="email"
                className="form-control"
                value={adminForm.email}
                onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Address</label>
              <input
                className="form-control"
                value={adminForm.address}
                onChange={(e) => setAdminForm({ ...adminForm, address: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Assigned Physician</label>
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
              <label className="form-label small fw-semibold mb-1">Insurance Provider</label>
              <input
                className="form-control"
                value={adminForm.insuranceProvider}
                onChange={(e) => setAdminForm({ ...adminForm, insuranceProvider: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Policy Number</label>
              <input
                className="form-control"
                value={adminForm.insurancePolicy}
                onChange={(e) => setAdminForm({ ...adminForm, insurancePolicy: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Emergency Contact Name</label>
              <input
                className="form-control"
                value={adminForm.emergencyName}
                onChange={(e) => setAdminForm({ ...adminForm, emergencyName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Emergency Contact Phone</label>
              <input
                className="form-control"
                value={adminForm.emergencyPhone}
                onChange={(e) => setAdminForm({ ...adminForm, emergencyPhone: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowEditAdminModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink">
                Save Administrative Info
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {showPortalModal && isStaff && (
        <ModalShell title="Create Patient Portal Login" onClose={() => setShowPortalModal(false)} maxWidth={460}>
          <form onSubmit={handleCreatePortalAccount} className="d-grid gap-3">
            <div>
              <label className="form-label small fw-semibold mb-1">Patient Email *</label>
              <input
                type="email"
                className="form-control"
                required
                value={portalForm.email}
                onChange={(e) => setPortalForm({ ...portalForm, email: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label small fw-semibold mb-1">Initial Password *</label>
              <input
                type="password"
                className="form-control"
                required
                minLength={6}
                value={portalForm.password}
                onChange={(e) => setPortalForm({ ...portalForm, password: e.target.value })}
              />
            </div>
            <div className="d-flex justify-content-end gap-2 pt-2 border-top">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowPortalModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink">
                Create Patient Account
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {showNoteModal && isDoctorOrAdmin && (
        <ModalShell title="New SOAP Encounter Note" onClose={() => setShowNoteModal(false)} maxWidth={740}>
          <form onSubmit={handleAddNote} className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Chief Complaint *</label>
              <input
                className="form-control"
                required
                value={noteForm.chiefComplaint}
                onChange={(e) => setNoteForm({ ...noteForm, chiefComplaint: e.target.value })}
              />
            </div>
            <div className="col-12">
              <div className="cl-form-section">Vital Signs</div>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">BP Systolic</label>
              <input
                type="number"
                className="form-control"
                value={noteForm.bpSystolic}
                onChange={(e) => setNoteForm({ ...noteForm, bpSystolic: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">BP Diastolic</label>
              <input
                type="number"
                className="form-control"
                value={noteForm.bpDiastolic}
                onChange={(e) => setNoteForm({ ...noteForm, bpDiastolic: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Heart Rate (bpm)</label>
              <input
                type="number"
                className="form-control"
                value={noteForm.heartRate}
                onChange={(e) => setNoteForm({ ...noteForm, heartRate: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Temp (°F)</label>
              <input
                type="number"
                step="0.1"
                className="form-control"
                value={noteForm.temperatureF}
                onChange={(e) => setNoteForm({ ...noteForm, temperatureF: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">SpO2 (%)</label>
              <input
                type="number"
                className="form-control"
                value={noteForm.oxygenSaturation}
                onChange={(e) => setNoteForm({ ...noteForm, oxygenSaturation: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                className="form-control"
                value={noteForm.weightKg}
                onChange={(e) => setNoteForm({ ...noteForm, weightKg: e.target.value })}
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
                value={noteForm.subjective}
                onChange={(e) => setNoteForm({ ...noteForm, subjective: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Objective</label>
              <textarea
                rows={2}
                className="form-control"
                value={noteForm.objective}
                onChange={(e) => setNoteForm({ ...noteForm, objective: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Assessment</label>
              <textarea
                rows={2}
                className="form-control"
                value={noteForm.assessment}
                onChange={(e) => setNoteForm({ ...noteForm, assessment: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Plan</label>
              <textarea
                rows={2}
                className="form-control"
                value={noteForm.plan}
                onChange={(e) => setNoteForm({ ...noteForm, plan: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Diagnosis Code</label>
              <input
                className="form-control"
                value={noteForm.diagnosisCode}
                onChange={(e) => setNoteForm({ ...noteForm, diagnosisCode: e.target.value })}
              />
            </div>
            <div className="col-md-8">
              <label className="form-label small fw-semibold mb-1">Diagnosis Description</label>
              <input
                className="form-control"
                value={noteForm.diagnosisDesc}
                onChange={(e) => setNoteForm({ ...noteForm, diagnosisDesc: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowNoteModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink">
                Sign & Save Note
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {showRxModal && isDoctorOrAdmin && (
        <ModalShell title="Write E-Prescription" onClose={() => setShowRxModal(false)}>
          {patient.allergies?.length > 0 && (
            <div className="alert alert-danger small py-2">
              <strong>Allergy Warning:</strong> Patient is allergic to {patient.allergies.join(', ')}
            </div>
          )}
          <form onSubmit={handleAddRx} className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Medication Name *</label>
              <input
                className="form-control"
                required
                value={rxForm.medicationName}
                onChange={(e) => setRxForm({ ...rxForm, medicationName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Dosage *</label>
              <input
                className="form-control"
                required
                value={rxForm.dosage}
                onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Route</label>
              <select className="form-select" value={rxForm.route} onChange={(e) => setRxForm({ ...rxForm, route: e.target.value })}>
                {['Oral', 'IV', 'IM', 'Topical', 'Inhaled', 'Subcutaneous'].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Frequency *</label>
              <input
                className="form-control"
                required
                value={rxForm.frequency}
                onChange={(e) => setRxForm({ ...rxForm, frequency: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Duration (Days)</label>
              <input
                type="number"
                className="form-control"
                min={1}
                value={rxForm.durationDays}
                onChange={(e) => setRxForm({ ...rxForm, durationDays: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Refills</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={rxForm.refills}
                onChange={(e) => setRxForm({ ...rxForm, refills: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Instructions</label>
              <textarea
                rows={2}
                className="form-control"
                value={rxForm.instructions}
                onChange={(e) => setRxForm({ ...rxForm, instructions: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowRxModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink">
                Issue Prescription
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete Patient Chart"
        message={`Permanently delete ${patient.firstName} ${patient.lastName} (${patient.mrn}) and all linked appointments, clinical notes, and prescriptions? This action cannot be undone.`}
        confirmLabel="Delete Chart"
        loading={deleting}
        onConfirm={handleDeletePatient}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
