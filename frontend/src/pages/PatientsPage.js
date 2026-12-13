import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, UserPlus, X } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

const INITIAL_PATIENT = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'Female',
  bloodGroup: 'O+',
  phone: '',
  email: '',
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
      .get('/auth/staff')
      .then((staff) => setDoctors(staff.filter((s) => s.role === 'doctor')))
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
    <div>
      <div className="toolbar">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-box">
            <Search size={16} color="var(--text-muted)" />
            <input
              placeholder="Search name, MRN, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: 8,
              border: '1px solid var(--border-strong)',
              background: '#fff',
            }}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="outpatient">Outpatient</option>
            <option value="inpatient">Inpatient</option>
            <option value="critical">Critical</option>
            <option value="discharged">Discharged</option>
          </select>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <UserPlus size={16} /> Register Patient
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient / MRN</th>
                <th>Age / Sex / Blood</th>
                <th>Allergies & Conditions</th>
                <th>Attending</th>
                <th>Status</th>
                <th>Chart</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6}>Loading patients...</td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    No matching patient records found.
                  </td>
                </tr>
              ) : (
                patients.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>
                        {p.firstName} {p.lastName}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {p.mrn} • {p.phone}
                      </div>
                    </td>
                    <td>
                      {calcAge(p.dateOfBirth)} yrs • {p.gender} • <strong>{p.bloodGroup}</strong>
                    </td>
                    <td>
                      {p.allergies?.length > 0 && p.allergies[0] !== 'None known' && (
                        <span className="badge badge-red" style={{ marginRight: 6 }}>
                          Allergy: {p.allergies.join(', ')}
                        </span>
                      )}
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                        {p.chronicConditions?.join(', ') || 'No chronic conditions'}
                      </div>
                    </td>
                    <td>{p.assignedDoctor?.name || 'Unassigned'}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td>
                      <Link to={`/patients/${p._id}`} className="btn btn-secondary btn-sm">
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

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>Register New Patient</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="form-grid">
              <div className="field">
                <label>First Name *</label>
                <input
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Last Name *</label>
                <input
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Gender *</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="field">
                <label>Blood Group</label>
                <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Care Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="outpatient">Outpatient</option>
                  <option value="inpatient">Inpatient</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="field">
                <label>Phone *</label>
                <input
                  required
                  placeholder="(555) 123-4567"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Assigned Attending Physician</label>
                <select
                  value={form.assignedDoctor}
                  onChange={(e) => setForm({ ...form, assignedDoctor: e.target.value })}
                >
                  <option value="">Assign to me</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.specialty || d.department})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label>Address</label>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="field">
                <label>Allergies (comma separated)</label>
                <input
                  placeholder="Penicillin, Peanuts"
                  value={form.allergiesText}
                  onChange={(e) => setForm({ ...form, allergiesText: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Chronic Conditions (comma separated)</label>
                <input
                  placeholder="Hypertension, Asthma"
                  value={form.conditionsText}
                  onChange={(e) => setForm({ ...form, conditionsText: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Insurance Provider</label>
                <input
                  value={form.insuranceProvider}
                  onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Policy Number</label>
                <input
                  value={form.insurancePolicy}
                  onChange={(e) => setForm({ ...form, insurancePolicy: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Emergency Contact Name</label>
                <input
                  value={form.emergencyName}
                  onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Emergency Phone</label>
                <input
                  value={form.emergencyPhone}
                  onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                />
              </div>

              <div className="field full" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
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

