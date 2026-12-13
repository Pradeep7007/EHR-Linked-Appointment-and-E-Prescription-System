import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ModalShell from '../components/ModalShell';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, ErrorAlert, LoadingState } from '../components/FeedbackStates';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const canPrescribe = user?.role === 'doctor' || user?.role === 'admin';
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [discontinueTarget, setDiscontinueTarget] = useState(null);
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
      setDiscontinueTarget(null);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const selectedPatient = patients.find((p) => p._id === form.patient);

  return (
    <div className="d-grid gap-3">
      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex gap-1 flex-wrap">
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
          <button
            type="button"
            className="btn btn-sm btn-carelink d-inline-flex align-items-center gap-1"
            onClick={() => setShowModal(true)}
          >
            <Plus size={15} /> New Prescription
          </button>
        )}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingState message="Loading prescriptions..." />
      ) : prescriptions.length === 0 ? (
        <EmptyState title="No prescriptions found" description="No medication orders match the selected filter." />
      ) : (
        <div className="cl-panel">
          <div className="table-responsive">
            <table className="table cl-table table-hover align-middle">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Medication & Dosage</th>
                  <th>Sig / Frequency</th>
                  <th>Prescriber</th>
                  <th>Status</th>
                  {canPrescribe && <th className="text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((rx) => (
                  <tr key={rx._id}>
                    <td>
                      <Link to={`/patients/${rx.patient?._id}`} className="fw-semibold text-decoration-none text-dark">
                        {rx.patient?.firstName} {rx.patient?.lastName}
                      </Link>
                      <div className="small text-muted tabular-nums">{rx.patient?.mrn}</div>
                    </td>
                    <td>
                      <div className="fw-semibold">{rx.medicationName}</div>
                      <div className="small text-secondary">
                        {rx.dosage} • {rx.route}
                      </div>
                    </td>
                    <td className="small">
                      <div>{rx.frequency}</div>
                      <div className="text-muted tabular-nums">
                        {rx.durationDays} days • {rx.refills} refills
                      </div>
                    </td>
                    <td className="small">{rx.doctor?.name}</td>
                    <td>
                      <StatusBadge status={rx.status} />
                    </td>
                    {canPrescribe && (
                      <td className="text-end">
                        {rx.status === 'active' && (
                          <div className="d-inline-flex gap-1">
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
                              onClick={() => setDiscontinueTarget(rx)}
                            >
                              Discontinue
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && canPrescribe && (
        <ModalShell title="Issue E-Prescription" onClose={() => setShowModal(false)}>
          {selectedPatient?.allergies?.length > 0 && selectedPatient.allergies[0] !== 'None known' && (
            <div className="alert alert-danger small py-2">
              <strong>Allergy Alert:</strong> {selectedPatient.firstName} has documented allergies to{' '}
              {selectedPatient.allergies.join(', ')}
            </div>
          )}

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
              <label className="form-label small fw-semibold mb-1">Medication Name *</label>
              <input
                className="form-control"
                required
                value={form.medicationName}
                onChange={(e) => setForm({ ...form, medicationName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Dosage *</label>
              <input
                className="form-control"
                required
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Route</label>
              <select className="form-select" value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })}>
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
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Duration (Days)</label>
              <input
                type="number"
                className="form-control"
                min={1}
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Refills</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={form.refills}
                onChange={(e) => setForm({ ...form, refills: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Instructions</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              />
            </div>
            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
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
        open={Boolean(discontinueTarget)}
        title="Discontinue Medication"
        message={`Discontinue ${discontinueTarget?.medicationName} for ${discontinueTarget?.patient?.firstName} ${discontinueTarget?.patient?.lastName}?`}
        confirmLabel="Discontinue"
        onConfirm={() => updateStatus(discontinueTarget._id, 'discontinued')}
        onCancel={() => setDiscontinueTarget(null)}
      />
    </div>
  );
}
