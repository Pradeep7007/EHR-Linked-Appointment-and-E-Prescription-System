import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function PrescriptionsPage() {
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
    <div>
      <div className="toolbar">
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'active', 'completed', 'discontinued'].map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setStatusFilter(s)}
              style={{ textTransform: 'capitalize' }}
            >
              {s}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Prescription
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Medication & Dosage</th>
                <th>Sig / Frequency</th>
                <th>Prescriber</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6}>Loading prescriptions...</td>
                </tr>
              ) : prescriptions.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    No prescriptions found.
                  </td>
                </tr>
              ) : (
                prescriptions.map((rx) => (
                  <tr key={rx._id}>
                    <td>
                      <Link to={`/patients/${rx.patient?._id}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {rx.patient?.firstName} {rx.patient?.lastName}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{rx.patient?.mrn}</div>
                    </td>
                    <td>
                      <strong>{rx.medicationName}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {rx.dosage} • {rx.route}
                      </div>
                    </td>
                    <td>
                      <div>{rx.frequency}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {rx.durationDays} days • {rx.refills} refills
                      </div>
                    </td>
                    <td>{rx.doctor?.name}</td>
                    <td>
                      <StatusBadge status={rx.status} />
                    </td>
                    <td>
                      {rx.status === 'active' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => updateStatus(rx._id, 'completed')}
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => updateStatus(rx._id, 'discontinued')}
                          >
                            Discontinue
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

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Issue E-Prescription</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>

            {selectedPatient?.allergies?.length > 0 && selectedPatient.allergies[0] !== 'None known' && (
              <div className="alert-error">
                <strong>Allergy Alert:</strong> {selectedPatient.firstName} has documented allergies to{' '}
                {selectedPatient.allergies.join(', ')}
              </div>
            )}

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
                <label>Medication Name *</label>
                <input
                  required
                  placeholder="Atorvastatin"
                  value={form.medicationName}
                  onChange={(e) => setForm({ ...form, medicationName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Dosage *</label>
                <input
                  required
                  placeholder="20 mg"
                  value={form.dosage}
                  onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Route</label>
                <select value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })}>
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
                  placeholder="Once daily at bedtime"
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Duration (Days)</label>
                <input
                  type="number"
                  min={1}
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Refills</label>
                <input
                  type="number"
                  min={0}
                  value={form.refills}
                  onChange={(e) => setForm({ ...form, refills: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Instructions</label>
                <textarea
                  rows={2}
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                />
              </div>
              <div className="field full" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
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

