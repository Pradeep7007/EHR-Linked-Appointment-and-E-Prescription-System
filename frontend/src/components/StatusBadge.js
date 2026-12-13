import React from 'react';

const STATUS_MAP = {
  active: 'text-bg-success',
  outpatient: 'text-bg-primary',
  inpatient: 'text-bg-warning',
  critical: 'text-bg-danger',
  discharged: 'text-bg-secondary',
  scheduled: 'text-bg-primary',
  'checked-in': 'text-bg-warning',
  'in-progress': 'text-bg-info',
  completed: 'text-bg-success',
  cancelled: 'text-bg-secondary',
  discontinued: 'text-bg-danger',
  ordered: 'text-bg-warning',
  inactive: 'text-bg-secondary',
};

export default function StatusBadge({ status }) {
  const tone = STATUS_MAP[status] || 'text-bg-secondary';
  return <span className={`badge rounded-pill text-capitalize ${tone}`}>{status || 'unknown'}</span>;
}
