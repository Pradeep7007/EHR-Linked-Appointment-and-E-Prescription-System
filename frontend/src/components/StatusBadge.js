import React from 'react';

const STATUS_MAP = {
  active: 'badge-green',
  outpatient: 'badge-blue',
  inpatient: 'badge-amber',
  critical: 'badge-red',
  discharged: 'badge-slate',
  scheduled: 'badge-blue',
  'checked-in': 'badge-amber',
  'in-progress': 'badge-teal',
  completed: 'badge-green',
  cancelled: 'badge-slate',
  discontinued: 'badge-red',
  ordered: 'badge-amber',
};

export default function StatusBadge({ status }) {
  const tone = STATUS_MAP[status] || 'badge-slate';
  return <span className={`badge ${tone}`}>{status || 'unknown'}</span>;
}

