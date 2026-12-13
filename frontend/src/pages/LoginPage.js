import React, { useState } from 'react';
import { HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'doctor',
    specialty: '',
    department: 'General Medicine',
    licenseNumber: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password: 'Password123!' }));
    setError('');
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="brand-icon" style={{ width: 44, height: 44 }}>
              <HeartPulse size={24} />
            </div>
            <span style={{ fontWeight: 700, fontSize: '1.25rem' }}>CareLink EHR</span>
          </div>
          <h1>Connected Clinical Records, Built for Care Teams.</h1>
          <p style={{ color: '#cbd5e1', maxWidth: 460, lineHeight: 1.6 }}>
            Manage longitudinal patient charts, structured SOAP encounter notes, vital signs,
            appointments, and e-prescriptions in a single secure workspace backed by MongoDB Atlas.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 14, maxWidth: 440 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Stethoscope size={20} color="#5eead4" />
            <span style={{ fontSize: '0.92rem', color: '#e2e8f0' }}>
              Structured SOAP notes, ICD-10 diagnoses & vitals tracking
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={20} color="#5eead4" />
            <span style={{ fontSize: '0.92rem', color: '#e2e8f0' }}>
              Role-based clinician access with instant allergy alerts
            </span>
          </div>
        </div>
      </section>

      <section className="auth-card-wrap">
        <div className="auth-card">
          <div className="tabs" style={{ marginBottom: 20 }}>
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Clinician Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Register Staff
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            {mode === 'register' && (
              <>
                <div className="field full">
                  <label>Full Name</label>
                  <input
                    required
                    placeholder="Dr. Jordan Patel"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="doctor">Physician (Doctor)</option>
                    <option value="nurse">Registered Nurse</option>
                    <option value="receptionist">Front Desk / Reception</option>
                  </select>
                </div>
                <div className="field">
                  <label>Specialty</label>
                  <input
                    placeholder="Internal Medicine"
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="field full">
              <label>Work Email</label>
              <input
                type="email"
                required
                placeholder="elena.vance@carelink.org"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field full">
              <label>Password</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div className="field full" style={{ marginTop: 6 }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In to CareLink'
                  : 'Create Clinical Account'}
              </button>
            </div>
          </form>

          <div className="demo-box">
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Demo Clinician Accounts (click to fill):</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('elena.vance@carelink.org')}
              >
                Dr. Elena Vance
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('marcus.chen@carelink.org')}
              >
                Dr. Marcus Chen
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemo('sarah.jenkins@carelink.org')}
              >
                Nurse Sarah
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

