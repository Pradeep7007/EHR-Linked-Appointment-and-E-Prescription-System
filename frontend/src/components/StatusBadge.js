import React from 'react';

const STATUS_MAP = {
  active: 'cl-badge-success',
  outpatient: 'cl-badge-info',
  inpatient: 'cl-badge-warning',
  critical: 'cl-badge-danger',
  discharged: 'cl-badge-neutral',
  scheduled: 'cl-badge-info',
  'checked-in': 'cl-badge-warning',
  'in-progress': 'cl-badge-teal',
  completed: 'cl-badge-success',
  cancelled: 'cl-badge-neutral',
  discontinued: 'cl-badge-danger',
  ordered: 'cl-badge-warning',
  inactive: 'cl-badge-neutral',
  admin: 'cl-badge-neutral',
  staff: 'cl-badge-info',
  doctor: 'cl-badge-teal',
  patient: 'cl-badge-neutral',
};

export default function StatusBadge({ status }) {
  const tone = STATUS_MAP[status] || 'cl-badge-neutral';
  return <span className={`cl-badge ${tone}`}>{status || 'unknown'}</span>;
}
