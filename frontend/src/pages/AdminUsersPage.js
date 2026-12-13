import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Power, Search, X } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'doctor',
  specialty: '',
  department: '',
  phone: '',
  licenseNumber: '',
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());
      const data = await api.get(`/users?${params.toString()}`);
      setUsers(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setForm({
      name: u.name || '',
      email: u.email || '',
      password: '',
      role: u.role,
      specialty: u.specialty || '',
      department: u.department || '',
      phone: u.phone || '',
      licenseNumber: u.licenseNumber || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingUser) {
        const payload = { ...form };
        if (!payload.password) {
          delete payload.password;
        }
        await api.put(`/users/${editingUser._id}`, payload);
      } else {
        await api.post('/users', form);
      }
      setShowModal(false);
      loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u) => {
    setError('');
    try {
      await api.patch(`/users/${u._id}/status`, { isActive: !u.isActive });
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="d-grid gap-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <div className="input-group" style={{ width: 270 }}>
            <span className="input-group-text bg-white">
              <Search size={16} />
            </span>
            <input
              className="form-control"
              placeholder="Search name, email, dept..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            style={{ width: 150 }}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="doctor">Doctors</option>
            <option value="staff">Staff</option>
          </select>

          <select
            className="form-select"
            style={{ width: 150 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <button type="button" className="btn btn-carelink d-inline-flex align-items-center gap-2" onClick={openCreateModal}>
          <Plus size={16} /> Create Staff / Doctor Account
        </button>
      </div>

      {error && <div className="alert alert-danger mb-0">{error}</div>}

      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Name & Email</th>
                <th>Role</th>
                <th>Department / Specialty</th>
                <th>License / Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-3">
                    Loading staff and doctor accounts...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-muted py-3">
                    No staff or doctor accounts found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="fw-semibold">{u.name}</div>
                      <div className="small text-muted">{u.email}</div>
                    </td>
                    <td>
                      <span className={`badge text-capitalize ${u.role === 'doctor' ? 'text-bg-success' : 'text-bg-primary'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <div>{u.department || 'General'}</div>
                      <div className="small text-muted">{u.specialty || '—'}</div>
                    </td>
                    <td>
                      <div>{u.licenseNumber || '—'}</div>
                      <div className="small text-muted">{u.phone || '—'}</div>
                    </td>
                    <td>
                      <StatusBadge status={u.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                          onClick={() => openEditModal(u)}
                        >
                          <Edit2 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                            u.isActive ? 'btn-outline-danger' : 'btn-outline-success'
                          }`}
                          onClick={() => handleToggleActive(u)}
                        >
                          <Power size={14} /> {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-backdrop-custom">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h5 fw-bold mb-0">
                {editingUser ? 'Update Staff / Doctor Account' : 'Create Staff / Doctor Account'}
              </h3>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name *</label>
                <input
                  className="form-control"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Role *</label>
                <select
                  className="form-select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="doctor">Doctor</option>
                  <option value="staff">Staff</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Work Email *</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">
                  {editingUser ? 'New Password (optional)' : 'Initial Password *'}
                </label>
                <input
                  type="password"
                  className="form-control"
                  required={!editingUser}
                  minLength={6}
                  placeholder={editingUser ? 'Leave blank to keep current' : 'Minimum 6 characters'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Department</label>
                <input
                  className="form-control"
                  placeholder="Cardiology / Admissions"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Specialty</label>
                <input
                  className="form-control"
                  placeholder="Internal Medicine / Intake"
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">License Number</label>
                <input
                  className="form-control"
                  placeholder="MD-123456"
                  value={form.licenseNumber}
                  onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                />
              </div>

              <div className="col-12 d-flex justify-content-end gap-2 pt-2">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-carelink" disabled={saving}>
                  {saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

