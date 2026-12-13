import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardPath, useAuth } from '../context/AuthContext';
import { ErrorAlert } from '../components/FeedbackStates';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@carelink.org', password: 'AdminCareLink!2026' },
  { label: 'Staff', email: 'sarah.jenkins@carelink.org', password: 'Password123!' },
  { label: 'Doctor', email: 'elena.vance@carelink.org', password: 'Password123!' },
  { label: 'Patient', email: 'amelia.hart@example.com', password: 'Password123!' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      navigate(getDashboardPath(loggedInUser.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cl-login-shell">
      <header className="cl-login-topbar d-flex align-items-center justify-content-between">
        <div>
          <span className="fw-bold fs-6">CareLink</span>
          <span className="text-light text-opacity-75 small ms-2">Hospital Management System</span>
        </div>
        <span className="small text-light text-opacity-75 d-none sm-inline d-sm-inline">
          Internal Clinical Access
        </span>
      </header>

      <main className="flex-grow-1 d-flex align-items-center justify-content-center p-3">
        <div className="w-100" style={{ maxWidth: 420 }}>
          <div className="cl-panel p-4">
            <h1 className="h5 fw-bold mb-1">Sign In to CareLink</h1>
            <p className="text-muted small mb-3">
              Use your hospital-issued email and password.
            </p>

            {error && (
              <div className="mb-3">
                <ErrorAlert message={error} onDismiss={() => setError('')} />
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-grid gap-3">
              <div>
                <label htmlFor="loginEmail" className="form-label small fw-semibold mb-1">
                  Email Address
                </label>
                <input
                  id="loginEmail"
                  type="email"
                  className="form-control"
                  required
                  autoComplete="username"
                  placeholder="name@carelink.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="loginPassword" className="form-label small fw-semibold mb-1">
                  Password
                </label>
                <input
                  id="loginPassword"
                  type="password"
                  className="form-control"
                  required
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-carelink py-2 mt-1" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-4 pt-3 border-top">
              <div className="small text-muted mb-2">Role access presets for verification:</div>
              <div className="d-grid gap-1" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {DEMO_ACCOUNTS.map((acct) => (
                  <button
                    key={acct.label}
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => {
                      setEmail(acct.email);
                      setPassword(acct.password);
                      setError('');
                    }}
                  >
                    {acct.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-muted small mt-3 mb-0">
            Accounts are provisioned by Hospital Administration and Admissions Staff.
          </p>
        </div>
      </main>
    </div>
  );
}
