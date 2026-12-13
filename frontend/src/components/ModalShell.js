import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function ModalShell({ title, onClose, maxWidth = 680, children }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="cl-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cl-modal" style={{ maxWidth }}>
        <div className="cl-modal-header">
          <h3 className="h6 fw-semibold mb-0">{title}</h3>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={15} />
          </button>
        </div>
        <div className="cl-modal-body">{children}</div>
      </div>
    </div>
  );
}

