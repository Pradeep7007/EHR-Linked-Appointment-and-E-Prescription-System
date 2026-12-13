import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, UserPlus, X } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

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
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <div className="input-group" style={{ width: 280 }}>
            <span className="input-group-text bg-white">
              <Search size={16} />
            </span>
            <input
              className="form-control"
              placeholder="Search name, MRN, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: 170 }}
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
          <button type="button" className="btn btn-carelink d-inline-flex align-items-center gap-2" onClick={() => setShowModal(true)}>
            <UserPlus size={16} /> Register Patient & Account
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger mb-0">{error}</div>}

      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Patient / MRN</th>
                <th>Age / Sex / Blood</th>
                <th>Portal Access</th>
                <th>Attending</th>
                <th>Status</th>
                <th>Chart</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-3">
                    Loading patients...
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-muted py-3">
                    No matching patient records found.
                  </td>
                </tr>
              ) : (
                patients.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="fw-bold">
                        {p.firstName} {p.lastName}
                      </div>
                      <div className="small text-muted">
                        {p.mrn} • {p.phone}
                      </div>
                    </td>
                    <td className="small">
                      {calcAge(p.dateOfBirth)} yrs • {p.gender} • <strong>{p.bloodGroup}</strong>
                    </td>
                    <td>
                      {p.userAccount ? (
                        <span className="badge text-bg-success">Portal Enabled</span>
                      ) : (
                        <span className="badge text-bg-secondary">No Portal Login</span>
                      )}
                    </td>
                    <td className="small">{p.assignedDoctor?.name || 'Unassigned'}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td>
                      <Link to={`/patients/${p._id}`} className="btn btn-sm btn-outline-secondary">
                        Open Chart
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && isStaff && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">Register Patient & Portal Account</h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">First Name *</label>
                <input
                  className="form-control"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Last Name *</label>
                <input
                  className="form-control"
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Date of Birth *</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Gender *</label>
                <select className="form-select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Blood Group</label>
                <select className="form-select" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone *</label>
                <input
                  className="form-control"
                  required
                  placeholder="(555) 123-4567"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Care Status</label>
                <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="outpatient">Outpatient</option>
                  <option value="inpatient">Inpatient</option>
                  <option value="critical">Critical</option>
                </select>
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
                    Create Patient Portal Login Account
                  </label>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">
                  Patient Email {form.createLoginAccount ? '*' : ''}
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
                  <label className="form-label small fw-semibold">Initial Portal Password *</label>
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
                <label className="form-label small fw-semibold">Assigned Attending Physician</label>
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

              <div className="col-12">
                <label className="form-label small fw-semibold">Address</label>
                <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Allergies (comma separated)</label>
                <input
                  className="form-control"
                  placeholder="Penicillin, Peanuts"
                  value={form.allergiesText}
                  onChange={(e) => setForm({ ...form, allergiesText: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Chronic Conditions (comma separated)</label>
                <input
                  className="form-control"
                  placeholder="Hypertension, Asthma"
                  value={form.conditionsText}
                  onChange={(e) => setForm({ ...form, conditionsText: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Insurance Provider</label>
                <input
                  className="form-control"
                  value={form.insuranceProvider}
                  onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Policy Number</label>
                <input
                  className="form-control"
                  value={form.insurancePolicy}
                  onChange={(e) => setForm({ ...form, insurancePolicy: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Emergency Contact Name</label>
                <input
                  className="form-control"
                  value={form.emergencyName}
                  onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Emergency Phone</label>
                <input
                  className="form-control"
                  value={form.emergencyPhone}
                  onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                />
              </div>

              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink d-inline-flex align-items-center gap-1" disabled={saving}>
                  <Plus size={16} /> {saving ? 'Saving...' : 'Save Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
