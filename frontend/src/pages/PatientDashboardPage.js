import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorAlert, LoadingState } from '../components/FeedbackStates';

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

  if (loading) return <LoadingState message="Loading your health record..." />;
  if (error) return <ErrorAlert message={error} />;

  const { patient, appointments, notes, prescriptions } = data;

  if (!patient) {
    return (
      <EmptyState
        title="No linked medical chart"
        description="Your portal account is active, but no clinical record has been linked yet. Contact hospital admissions staff."
      />
    );
  }

  return (
    <div className="d-grid gap-3">
      <div className="cl-panel p-3">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 className="h5 fw-bold mb-0">
                {patient.firstName} {patient.lastName}
              </h2>
              <span className="cl-badge cl-badge-neutral tabular-nums">{patient.mrn}</span>
              <StatusBadge status={patient.status} />
            </div>
            <div className="text-secondary small mt-2">
              DOB: <span className="tabular-nums">{new Date(patient.dateOfBirth).toLocaleDateString()}</span> •{' '}
              {patient.gender} • Blood Group: <strong>{patient.bloodGroup}</strong>
            </div>
            <div className="text-muted small mt-1">
              Primary Physician: <strong>{patient.assignedDoctor?.name || 'Unassigned'}</strong>
              {patient.assignedDoctor?.specialty ? ` (${patient.assignedDoctor.specialty})` : ''} • Insurance:{' '}
              {patient.insurance?.provider || 'Self-Pay'}
            </div>
          </div>

          <div className="text-md-end small text-muted">
            <div className="tabular-nums">{patient.phone}</div>
            <div>{patient.address || 'No address on file'}</div>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-3 mt-3 pt-3 border-top small">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <strong>Allergies:</strong>
            {patient.allergies?.length ? (
              patient.allergies.map((a) => (
                <span key={a} className="cl-badge cl-badge-danger">
                  {a}
                </span>
              ))
            ) : (
              <span className="text-muted">None documented</span>
            )}
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <strong>Conditions:</strong>
            {patient.chronicConditions?.length ? (
              patient.chronicConditions.map((c) => (
                <span key={c} className="cl-badge cl-badge-warning">
                  {c}
                </span>
              ))
            ) : (
              <span className="text-muted">None</span>
            )}
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="cl-panel h-100">
            <div className="cl-panel-header">
              <h3 className="cl-panel-title">Appointments</h3>
            </div>
            <div className="table-responsive">
              <table className="table cl-table align-middle">
                <thead>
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
                        <td className="small tabular-nums">{new Date(a.scheduledAt).toLocaleString()}</td>
                        <td className="small">{a.doctor?.name}</td>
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
          <div className="cl-panel h-100">
            <div className="cl-panel-header">
              <h3 className="cl-panel-title">Prescriptions</h3>
            </div>
            <div className="table-responsive">
              <table className="table cl-table align-middle">
                <thead>
                  <tr>
                    <th>Medication</th>
                    <th>Instructions</th>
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
                          <div className="small text-muted">{rx.dosage}</div>
                        </td>
                        <td className="small">
                          <div>{rx.frequency}</div>
                          <div className="text-muted">{rx.instructions}</div>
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

      <div className="cl-panel">
        <div className="cl-panel-header">
          <h3 className="cl-panel-title">Visit Summaries & Vitals</h3>
        </div>
        <div className="p-3 d-grid gap-3">
          {notes.length === 0 ? (
            <p className="text-muted small mb-0">No clinical visit summaries available.</p>
          ) : (
            notes.map((n) => (
              <div key={n._id} className="p-3 border rounded bg-light">
                <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                  <strong>{n.chiefComplaint}</strong>
                  <span className="small text-muted tabular-nums">
                    {n.doctor?.name} • {new Date(n.visitDate).toLocaleDateString()}
                  </span>
                </div>
                {n.vitals && (
                  <div className="cl-vital-bar mb-2">
                    {n.vitals.bpSystolic && (
                      <div className="cl-vital-item">
                        <div className="cl-vital-label">Blood Pressure</div>
                        <div className="cl-vital-val">
                          {n.vitals.bpSystolic}/{n.vitals.bpDiastolic} mmHg
                        </div>
                      </div>
                    )}
                    {n.vitals.heartRate && (
                      <div className="cl-vital-item">
                        <div className="cl-vital-label">Heart Rate</div>
                        <div className="cl-vital-val">{n.vitals.heartRate} bpm</div>
                      </div>
                    )}
                    {n.vitals.temperatureF && (
                      <div className="cl-vital-item">
                        <div className="cl-vital-label">Temperature</div>
                        <div className="cl-vital-val">{n.vitals.temperatureF} °F</div>
                      </div>
                    )}
                    {n.vitals.oxygenSaturation && (
                      <div className="cl-vital-item">
                        <div className="cl-vital-label">SpO2</div>
                        <div className="cl-vital-val">{n.vitals.oxygenSaturation}%</div>
                      </div>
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
