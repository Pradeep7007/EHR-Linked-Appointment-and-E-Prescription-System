import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import PrescriptionFormModal, { PRESCRIPTION_CATEGORIES } from '../components/PrescriptionFormModal';
import PrescriptionItemsList, { getPrescriptionItems } from '../components/PrescriptionItemsList';
import { EmptyState, ErrorAlert, LoadingState } from '../components/FeedbackStates';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const canPrescribe = user?.role === 'doctor' || user?.role === 'admin';
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [discontinueTarget, setDiscontinueTarget] = useState(null);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      const q = params.toString() ? `?${params.toString()}` : '';
      const [rxList, pts] = await Promise.all([api.get(`/prescriptions${q}`), api.get('/patients')]);
      setPrescriptions(rxList);
      setPatients(pts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreatePrescription = async (payload) => {
    await api.post('/prescriptions', payload);
    loadAll();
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

  const formatTargetSummary = (rx) => {
    const items = getPrescriptionItems(rx);
    if (items.length === 0) return 'this prescription';
    if (items.length === 1) return `${items[0].medicationName}`;
    return `${items.length} prescribed items`;
  };

  return (
    <div className="d-grid gap-3">
      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2 align-items-center">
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

          <select
            className="form-select form-select-sm"
            style={{ width: 165 }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {PRESCRIPTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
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
        <EmptyState title="No prescriptions found" description="No medication orders match the selected filters." />
      ) : (
        <div className="cl-panel">
          <div className="table-responsive">
            <table className="table cl-table table-hover align-middle">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Medications by Category</th>
                  <th>Prescriber & Date</th>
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
                      {rx.diagnosis && <div className="small text-secondary mt-1">{rx.diagnosis}</div>}
                    </td>
                    <td>
                      <PrescriptionItemsList rx={rx} />
                      {rx.notes && <div className="small text-muted mt-1">Note: {rx.notes}</div>}
                    </td>
                    <td className="small text-nowrap">
                      <div>{rx.doctor?.name}</div>
                      <div className="text-muted tabular-nums">
                        {new Date(rx.prescribedAt).toLocaleDateString()} • {rx.refills || 0} refills
                      </div>
                    </td>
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

      {canPrescribe && (
        <PrescriptionFormModal
          open={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleCreatePrescription}
          patients={patients}
        />
      )}

      <ConfirmDialog
        open={Boolean(discontinueTarget)}
        title="Discontinue Prescription"
        message={`Discontinue ${formatTargetSummary(discontinueTarget)} for ${discontinueTarget?.patient?.firstName} ${discontinueTarget?.patient?.lastName}?`}
        confirmLabel="Discontinue"
        onConfirm={() => updateStatus(discontinueTarget._id, 'discontinued')}
        onCancel={() => setDiscontinueTarget(null)}
      />
    </div>
  );
}
