import React from 'react';
import ModalShell from './ModalShell';

export default function ConfirmDialog({
  open,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  confirmVariant = 'btn-danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <ModalShell title={title} onClose={onCancel} maxWidth={440}>
      <p className="small text-secondary mb-4">{message}</p>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="button" className={`btn btn-sm ${confirmVariant}`} onClick={onConfirm} disabled={loading}>
          {loading ? 'Processing...' : confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}

