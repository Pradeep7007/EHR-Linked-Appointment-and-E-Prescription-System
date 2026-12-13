import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Lock, ShieldCheck, Stethoscope } from 'lucide-react';
import { getDashboardPath, useAuth } from '../context/AuthContext';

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

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="container-fluid min-vh-100 px-0">
      <div className="row g-0 min-vh-100">
        <div className="col-lg-6 auth-hero p-5 d-flex flex-column justify-content-between">
          <div>
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="brand-icon" style={{ width: 44, height: 44 }}>
                <HeartPulse size={24} />
              </div>
              <span className="fs-4 fw-bold">CareLink EHR</span>
            </div>
            <h1 className="display-6 fw-bold mb-3">
              Controlled Hospital Access & Electronic Health Records.
            </h1>
            <p className="text-light text-opacity-75" style={{ maxWidth: 480, lineHeight: 1.65 }}>
              Role-governed access for Hospital Administrators, Admissions Staff, Attending
              Physicians, and Patients. All accounts are provisioned internally to protect patient
              health data.
            </p>
          </div>

          <div className="d-grid gap-3" style={{ maxWidth: 440 }}>
            <div className="d-flex align-items-center gap-3">
              <ShieldCheck size={20} color="#5eead4" />
              <span className="small text-light text-opacity-90">
                Admin-controlled provisioning for Staff and Doctor accounts
              </span>
            </div>
            <div className="d-flex align-items-center gap-3">
              <Stethoscope size={20} color="#5eead4" />
              <span className="small text-light text-opacity-90">
                Dedicated clinical workspaces and scoped Patient Health Portal
              </span>
            </div>
            <div className="d-flex align-items-center gap-3">
              <Lock size={20} color="#5eead4" />
              <span className="small text-light text-opacity-90">
                Zero public registration with strict server-side role authorization
              </span>
            </div>
          </div>
        </div>

        <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 bg-light">
          <div className="card shadow-sm border-0 p-4 w-100" style={{ maxWidth: 440, borderRadius: 16 }}>
            <div className="card-body">
              <h2 className="h4 fw-bold mb-1">Sign In to CareLink</h2>
              <p className="text-muted small mb-4">
                Enter your hospital-issued credentials to access your role portal.
              </p>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="d-grid gap-3">
                <div>
                  <label className="form-label small fw-semibold">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    placeholder="name@carelink.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-carelink fw-semibold py-2 mt-1" disabled={submitting}>
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              <div className="alert alert-info mt-4 mb-0 small">
                <div className="fw-semibold mb-2">Seeded Role Accounts (click to fill):</div>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark"
                    onClick={() => fillDemo('admin@carelink.org', 'AdminCareLink!2026')}
                  >
                    Admin
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => fillDemo('sarah.jenkins@carelink.org', 'Password123!')}
                  >
                    Staff
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success"
                    onClick={() => fillDemo('elena.vance@carelink.org', 'Password123!')}
                  >
                    Doctor
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => fillDemo('amelia.hart@example.com', 'Password123!')}
                  >
                    Patient
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
