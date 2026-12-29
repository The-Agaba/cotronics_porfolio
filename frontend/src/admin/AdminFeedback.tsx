import React, { useEffect } from 'react';

export const AdminToast: React.FC<{ message: string | null; tone?: 'success' | 'error' | 'info'; onClose: () => void }> = ({ message, tone = 'success', onClose }) => {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onClose, 4500);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div className={`admin-toast admin-toast-${tone}`} role="status">
      <span>{message}</span>
      <button type="button" aria-label="Dismiss notification" onClick={onClose}>×</button>
    </div>
  );
};

export const AdminConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ open, title, message, confirmLabel = 'Confirm', destructive = false, onCancel, onConfirm }) => {
  if (!open) return null;
  return (
    <div className="admin-confirm-backdrop" role="presentation">
      <div className="admin-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-confirm-title">
        <h3 id="admin-confirm-title" className="h5 mb-2">{title}</h3>
        <p className="text-muted mb-4">{message}</p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
          <button type="button" className={`btn ${destructive ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
};
