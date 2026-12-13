import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ModalShell from '../components/ModalShell';
import { EmptyState, ErrorAlert, LoadingState } from '../components/FeedbackStates';

const INITIAL_PATIENT = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'Female',
  bloodGroup: 'O+',
  phone: '',
  email: '',
  accountPassword: '',
  createLoginAccount: true,
  address: '',
  allergiesText: '',
  conditionsText: '',
  status: 'active',
  emergencyName: '',
  emergencyRelationship: '',
  emergencyPhone: '',
  insuranceProvider: '',
  insurancePolicy: '',
  assignedDoctor: '',
};

export default function PatientsPage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'staff';
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(INITIAL_PATIENT);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadPatients = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const data = await api.get(`/patients?${params.toString()}`);
      setPatients(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  useEffect(() => {
    api
      .get('/auth/doctors')
      .then(setDoctors)
      .catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/patients', {
        firstName: form.firstName,
        lastName: form.lastName,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        phone: form.phone,
        email: form.email,
        createLoginAccount: form.createLoginAccount,
        accountPassword: form.createLoginAccount ? form.accountPassword : '',
        address: form.address,
        status: form.status,
        assignedDoctor: form.assignedDoctor || undefined,
        allergies: form.allergiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        chronicConditions: form.conditionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        emergencyContact: {
          name: form.emergencyName,
          relationship: form.emergencyRelationship,
          phone: form.emergencyPhone,
        },
        insurance: {
          provider: form.insuranceProvider,
          policyNumber: form.insurancePolicy,
        },
      });
      setForm(INITIAL_PATIENT);
      setShowModal(false);
      loadPatients();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const calcAge = (dob) => {
    if (!dob) return '-';
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
  };

  return (
    <div className="d-grid gap-3">
      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <div className="input-group input-group-sm" style={{ width: 260 }}>
            <span className="input-group-text bg-white">
              <Search size={14} />
            </span>
            <input
              className="form-control"
              placeholder="Search name, MRN, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select form-select-sm"
            style={{ width: 155 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="outpatient">Outpatient</option>
            <option value="inpatient">Inpatient</option>
            <option value="critical">Critical</option>
            <option value="discharged">Discharged</option>
          </select>
        </div>

        {isStaff && (
          <button
            type="button"
            className="btn btn-sm btn-carelink d-inline-flex align-items-center gap-1"
            onClick={() => setShowModal(true)}
          >
            <Plus size={15} /> Register Patient
          </button>
        )}
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingState message="Loading patient directory..." />
      ) : patients.length === 0 ? (
        <EmptyState
          title="No matching patient records"
          description="Adjust your search criteria or register a new patient."
        />
      ) : (
        <div className="cl-panel">
          <div className="table-responsive">
            <table className="table cl-table table-hover align-middle">
              <thead>
                <tr>
                  <th>Patient & MRN</th>
                  <th>Demographics</th>
                  <th>Phone</th>
                  <th>Portal Access</th>
                  <th>Attending</th>
                  <th>Status</th>
                  <th className="text-end">Record</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="fw-semibold text-dark">
                        {p.firstName} {p.lastName}
                      </div>
                      <div className="small text-muted tabular-nums">{p.mrn}</div>
                    </td>
                    <td className="small tabular-nums">
                      {calcAge(p.dateOfBirth)} yrs • {p.gender} • <strong>{p.bloodGroup}</strong>
                    </td>
                    <td className="small tabular-nums">{p.phone}</td>
                    <td>
                      {p.userAccount ? (
                        <span className="cl-badge cl-badge-success">Enabled</span>
                      ) : (
                        <span className="cl-badge cl-badge-neutral">Not Linked</span>
                      )}
                    </td>
                    <td className="small">{p.assignedDoctor?.name || 'Unassigned'}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="text-end">
                      <Link to={`/patients/${p._id}`} className="btn btn-sm btn-outline-secondary">
                        Open Chart
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && isStaff && (
        <ModalShell title="Register Patient & Portal Account" onClose={() => setShowModal(false)} maxWidth={740}>
          <form onSubmit={handleCreate} className="row g-3">
            <div className="col-12">
              <div className="cl-form-section">Patient Demographics</div>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">First Name *</label>
              <input
                className="form-control"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Last Name *</label>
              <input
                className="form-control"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Date of Birth *</label>
              <input
                type="date"
                className="form-control"
                required
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Gender *</label>
              <select className="form-select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Blood Group</label>
              <select className="form-select" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Phone *</label>
              <input
                className="form-control"
                required
                placeholder="(555) 123-4567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Care Status</label>
              <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="outpatient">Outpatient</option>
                <option value="inpatient">Inpatient</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Address</label>
              <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>

            <div className="col-12">
              <div className="cl-form-section">Portal Credentials</div>
            </div>
            <div className="col-12">
              <div className="form-check">
                <input
                  id="createLoginAccount"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.createLoginAccount}
                  onChange={(e) => setForm({ ...form, createLoginAccount: e.target.checked })}
                />
                <label htmlFor="createLoginAccount" className="form-check-label small fw-semibold">
                  Provision Patient Portal Login Account
                </label>
              </div>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">
                Email {form.createLoginAccount ? '*' : ''}
              </label>
              <input
                type="email"
                className="form-control"
                required={form.createLoginAccount}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            {form.createLoginAccount && (
              <div className="col-md-6">
                <label className="form-label small fw-semibold mb-1">Initial Password *</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={form.accountPassword}
                  onChange={(e) => setForm({ ...form, accountPassword: e.target.value })}
                />
              </div>
            )}

            <div className="col-12">
              <div className="cl-form-section">Clinical & Insurance</div>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold mb-1">Assigned Attending Physician</label>
              <select
                className="form-select"
                value={form.assignedDoctor}
                onChange={(e) => setForm({ ...form, assignedDoctor: e.target.value })}
              >
                <option value="">Select physician...</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.specialty || d.department})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Allergies (comma separated)</label>
              <input
                className="form-control"
                placeholder="Penicillin, Peanuts"
                value={form.allergiesText}
                onChange={(e) => setForm({ ...form, allergiesText: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Chronic Conditions (comma separated)</label>
              <input
                className="form-control"
                placeholder="Hypertension, Asthma"
                value={form.conditionsText}
                onChange={(e) => setForm({ ...form, conditionsText: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Insurance Provider</label>
              <input
                className="form-control"
                value={form.insuranceProvider}
                onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Policy Number</label>
              <input
                className="form-control"
                value={form.insurancePolicy}
                onChange={(e) => setForm({ ...form, insurancePolicy: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Emergency Contact Name</label>
              <input
                className="form-control"
                value={form.emergencyName}
                onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Emergency Contact Phone</label>
              <input
                className="form-control"
                value={form.emergencyPhone}
                onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
              />
            </div>

            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink" disabled={saving}>
                {saving ? 'Saving...' : 'Save Patient'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
