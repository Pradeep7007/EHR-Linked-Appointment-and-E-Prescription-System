import React, { useEffect, useState } from 'react';
import { AlertTriangle, Calendar, FileText, HeartPulse, Pill } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function PatientDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="card p-4">Loading your health portal...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  const { patient, appointments, notes, prescriptions } = data;

  if (!patient) {
    return (
      <div className="alert alert-warning">
        Your portal login is active, but no clinical chart has been linked yet. Please contact hospital admissions staff.
      </div>
    );
  }

  return (
    <div className="d-grid gap-4">
      <div className="card shadow-sm border-0">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <HeartPulse size={20} className="text-carelink" />
                <h2 className="h4 fw-bold mb-0">
                  {patient.firstName} {patient.lastName}
                </h2>
                <span className="badge text-bg-secondary">{patient.mrn}</span>
                <StatusBadge status={patient.status} />
              </div>
              <div className="text-muted small mt-2">
                DOB: {new Date(patient.dateOfBirth).toLocaleDateString()} • Gender: {patient.gender} • Blood Group:{' '}
                <strong>{patient.bloodGroup}</strong>
              </div>
              <div className="text-muted small mt-1">
                Primary Physician: <strong>{patient.assignedDoctor?.name || 'Unassigned'}</strong>
                {patient.assignedDoctor?.specialty ? ` (${patient.assignedDoctor.specialty})` : ''} • Insurance:{' '}
                {patient.insurance?.provider || 'Self-Pay'}
              </div>
            </div>

            <div className="text-end small text-muted">
              <div>Phone: {patient.phone}</div>
              <div>{patient.address}</div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-3 mt-3 pt-3 border-top small">
            <div className="d-flex align-items-center gap-2">
              <AlertTriangle size={15} className="text-danger" />
              <strong>Allergies:</strong>
              {patient.allergies?.length ? (
                patient.allergies.map((a) => (
                  <span key={a} className="badge text-bg-danger">
                    {a}
                  </span>
                ))
              ) : (
                <span className="text-muted">None documented</span>
              )}
            </div>
            <div className="d-flex align-items-center gap-2">
              <strong>Chronic Conditions:</strong>
              {patient.chronicConditions?.length ? (
                patient.chronicConditions.map((c) => (
                  <span key={c} className="badge text-bg-warning">
                    {c}
                  </span>
                ))
              ) : (
                <span className="text-muted">None</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
              <Calendar size={18} className="text-carelink" />
              <h3 className="h6 fw-bold mb-0">My Appointments</h3>
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Date & Time</th>
                    <th>Physician</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-muted py-3">
                        No appointments on file.
                      </td>
                    </tr>
                  ) : (
                    appointments.map((a) => (
                      <tr key={a._id}>
                        <td className="small">{new Date(a.scheduledAt).toLocaleString()}</td>
                        <td>{a.doctor?.name}</td>
                        <td className="small">{a.reason}</td>
                        <td>
                          <StatusBadge status={a.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
              <Pill size={18} className="text-carelink" />
              <h3 className="h6 fw-bold mb-0">My Prescriptions</h3>
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Medication</th>
                    <th>Dosage & Sig</th>
                    <th>Prescriber</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {prescriptions.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-muted py-3">
                        No prescriptions on file.
                      </td>
                    </tr>
                  ) : (
                    prescriptions.map((rx) => (
                      <tr key={rx._id}>
                        <td>
                          <div className="fw-semibold">{rx.medicationName}</div>
                          <div className="small text-muted">{rx.instructions}</div>
                        </td>
                        <td className="small">
                          {rx.dosage} • {rx.frequency}
                        </td>
                        <td className="small">{rx.doctor?.name}</td>
                        <td>
                          <StatusBadge status={rx.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex align-items-center gap-2">
          <FileText size={18} className="text-carelink" />
          <h3 className="h6 fw-bold mb-0">My Visit Summaries & Vitals</h3>
        </div>
        <div className="card-body d-grid gap-3">
          {notes.length === 0 ? (
            <p className="text-muted small mb-0">No clinical visit summaries available.</p>
          ) : (
            notes.map((n) => (
              <div key={n._id} className="p-3 border rounded bg-light">
                <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                  <strong>{n.chiefComplaint}</strong>
                  <span className="small text-muted">
                    {n.doctor?.name} • {new Date(n.visitDate).toLocaleDateString()}
                  </span>
                </div>
                {n.vitals && (
                  <div className="d-flex flex-wrap gap-2 mb-2 small">
                    {n.vitals.bpSystolic && (
                      <span className="badge text-bg-light border">
                        BP: {n.vitals.bpSystolic}/{n.vitals.bpDiastolic} mmHg
                      </span>
                    )}
                    {n.vitals.heartRate && (
                      <span className="badge text-bg-light border">HR: {n.vitals.heartRate} bpm</span>
                    )}
                    {n.vitals.temperatureF && (
                      <span className="badge text-bg-light border">Temp: {n.vitals.temperatureF} °F</span>
                    )}
                    {n.vitals.oxygenSaturation && (
                      <span className="badge text-bg-light border">SpO2: {n.vitals.oxygenSaturation}%</span>
                    )}
                  </div>
                )}
                <div className="small text-secondary">
                  <div>
                    <strong>Assessment:</strong> {n.soap?.assessment || '—'}
                  </div>
                  <div>
                    <strong>Care Plan:</strong> {n.soap?.plan || '—'}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

