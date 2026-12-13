import React from 'react';

export function LoadingState({ message = 'Loading records...' }) {
  return (
    <div className="cl-panel p-4 d-flex align-items-center gap-3 text-secondary">
      <div className="spinner-border spinner-border-sm text-secondary" role="status" aria-hidden="true" />
      <span className="small">{message}</span>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="cl-panel p-4 text-center">
      <div className="fw-semibold text-dark">{title}</div>
      {description && <div className="small text-muted mt-1">{description}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorAlert({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="alert alert-danger d-flex align-items-center justify-content-between py-2 px-3 mb-0 small" role="alert">
      <span>{message}</span>
      {onDismiss && (
        <button type="button" className="btn-close btn-sm" aria-label="Close" onClick={onDismiss} />
      )}
    </div>
  );
}

