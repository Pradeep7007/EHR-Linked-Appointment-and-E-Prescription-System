import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import ModalShell from '../components/ModalShell';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState, ErrorAlert, LoadingState } from '../components/FeedbackStates';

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
  const [confirmTarget, setConfirmTarget] = useState(null);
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

  const handleConfirmToggle = async () => {
    if (!confirmTarget) return;
    setSaving(true);
    setError('');
    try {
      await api.patch(`/users/${confirmTarget._id}/status`, { isActive: !confirmTarget.isActive });
      setConfirmTarget(null);
      loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-grid gap-3">
      <div className="cl-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <div className="input-group input-group-sm" style={{ width: 250 }}>
            <span className="input-group-text bg-white">
              <Search size={14} />
            </span>
            <input
              className="form-control"
              placeholder="Search name, email, department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-select form-select-sm"
            style={{ width: 135 }}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="doctor">Doctors</option>
            <option value="staff">Staff</option>
          </select>

          <select
            className="form-select form-select-sm"
            style={{ width: 135 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-carelink d-inline-flex align-items-center gap-1"
          onClick={openCreateModal}
        >
          <Plus size={15} /> New Staff / Doctor
        </button>
      </div>

      <ErrorAlert message={error} onDismiss={() => setError('')} />

      {loading ? (
        <LoadingState message="Loading staff and doctor accounts..." />
      ) : users.length === 0 ? (
        <EmptyState
          title="No accounts match the current filters"
          description="Try clearing filters or create a new staff or physician account."
        />
      ) : (
        <div className="cl-panel">
          <div className="table-responsive">
            <table className="table cl-table table-hover align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Department & Specialty</th>
                  <th>License</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="fw-semibold text-dark">{u.name}</div>
                      <div className="small text-muted">{u.email}</div>
                    </td>
                    <td>
                      <StatusBadge status={u.role} />
                    </td>
                    <td>
                      <div>{u.department || 'General'}</div>
                      <div className="small text-muted">{u.specialty || '—'}</div>
                    </td>
                    <td className="tabular-nums small">{u.licenseNumber || '—'}</td>
                    <td className="tabular-nums small">{u.phone || '—'}</td>
                    <td>
                      <StatusBadge status={u.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => openEditModal(u)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${u.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`}
                          onClick={() => setConfirmTarget(u)}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <ModalShell
          title={editingUser ? 'Edit Staff / Doctor Account' : 'Create Staff / Doctor Account'}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12">
              <div className="cl-form-section">Account Identity</div>
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Full Name *</label>
              <input
                className="form-control"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Role *</label>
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
              <label className="form-label small fw-semibold mb-1">Work Email *</label>
              <input
                type="email"
                className="form-control"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">
                {editingUser ? 'Reset Password (optional)' : 'Initial Password *'}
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

            <div className="col-12">
              <div className="cl-form-section">Department & Credentials</div>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Department</label>
              <input
                className="form-control"
                placeholder="Cardiology / Admissions"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Specialty</label>
              <input
                className="form-control"
                placeholder="Internal Medicine"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">Phone</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold mb-1">License Number</label>
              <input
                className="form-control"
                placeholder="MD-123456"
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
              />
            </div>

            <div className="col-12 d-flex justify-content-end gap-2 pt-2 border-top mt-3">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-sm btn-carelink" disabled={saving}>
                {saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create Account'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.isActive ? 'Deactivate Account' : 'Activate Account'}
        message={
          confirmTarget?.isActive
            ? `Deactivate ${confirmTarget?.name} (${confirmTarget?.email})? They will be blocked from signing in until reactivated.`
            : `Reactivate ${confirmTarget?.name} (${confirmTarget?.email}) so they can sign in again?`
        }
        confirmLabel={confirmTarget?.isActive ? 'Deactivate' : 'Activate'}
        confirmVariant={confirmTarget?.isActive ? 'btn-danger' : 'btn-success'}
        loading={saving}
        onConfirm={handleConfirmToggle}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
