import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const canPrescribe = user?.role === 'doctor' || user?.role === 'admin';
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    patient: '',
    medicationName: '',
    dosage: '',
    frequency: '',
    route: 'Oral',
    durationDays: 30,
    refills: 2,
    instructions: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const q = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const [rxList, pts] = await Promise.all([api.get(`/prescriptions${q}`), api.get('/patients')]);
      setPrescriptions(rxList);
      setPatients(pts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/prescriptions', {
        ...form,
        durationDays: Number(form.durationDays),
        refills: Number(form.refills),
      });
      setShowModal(false);
      setForm({
        patient: '',
        medicationName: '',
        dosage: '',
        frequency: '',
        route: 'Oral',
        durationDays: 30,
        refills: 2,
        instructions: '',
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/prescriptions/${id}/status`, { status });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const selectedPatient = patients.find((p) => p._id === form.patient);

  return (
    <div className="d-grid gap-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex gap-1">
          {['all', 'active', 'completed', 'discontinued'].map((s) => (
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
        {canPrescribe && (
          <button type="button" className="btn btn-carelink d-inline-flex align-items-center gap-2" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Prescription
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger mb-0">{error}</div>}

      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Patient</th>
                <th>Medication & Dosage</th>
                <th>Sig / Frequency</th>
                <th>Prescriber</th>
                <th>Status</th>
                {canPrescribe && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={canPrescribe ? 6 : 5} className="py-3">
                    Loading prescriptions...
                  </td>
                </tr>
              ) : prescriptions.length === 0 ? (
                <tr>
                  <td colSpan={canPrescribe ? 6 : 5} className="text-muted py-3">
                    No prescriptions found.
                  </td>
                </tr>
              ) : (
                prescriptions.map((rx) => (
                  <tr key={rx._id}>
                    <td>
                      <Link to={`/patients/${rx.patient?._id}`} className="fw-bold text-carelink text-decoration-none">
                        {rx.patient?.firstName} {rx.patient?.lastName}
                      </Link>
                      <div className="small text-muted">{rx.patient?.mrn}</div>
                    </td>
                    <td>
                      <strong>{rx.medicationName}</strong>
                      <div className="small text-secondary">
                        {rx.dosage} • {rx.route}
                      </div>
                    </td>
                    <td className="small">
                      <div>{rx.frequency}</div>
                      <div className="text-muted">
                        {rx.durationDays} days • {rx.refills} refills
                      </div>
                    </td>
                    <td className="small">{rx.doctor?.name}</td>
                    <td>
                      <StatusBadge status={rx.status} />
                    </td>
                    {canPrescribe && (
                      <td>
                        {rx.status === 'active' && (
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => updateStatus(rx._id, 'completed')}
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => updateStatus(rx._id, 'discontinued')}
                            >
                              Discontinue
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

      {showModal && canPrescribe && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">Issue E-Prescription</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>

            {selectedPatient?.allergies?.length > 0 && selectedPatient.allergies[0] !== 'None known' && (
              <div className="alert alert-danger small">
                <strong>Allergy Alert:</strong> {selectedPatient.firstName} has documented allergies to{' '}
                {selectedPatient.allergies.join(', ')}
              </div>
            )}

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
                <label className="form-label small fw-semibold">Medication Name *</label>
                <input
                  className="form-control"
                  required
                  value={form.medicationName}
                  onChange={(e) => setForm({ ...form, medicationName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Dosage *</label>
                <input className="form-control" required value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Route</label>
                <select className="form-select" value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })}>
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
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Duration (Days)</label>
                <input
                  type="number"
                  className="form-control"
                  min={1}
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Refills</label>
                <input
                  type="number"
                  className="form-control"
                  min={0}
                  value={form.refills}
                  onChange={(e) => setForm({ ...form, refills: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Instructions</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>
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
