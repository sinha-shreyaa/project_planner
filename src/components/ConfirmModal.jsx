// Purpose: Small confirmation dialog for destructive actions.
import { FiAlertTriangle } from 'react-icons/fi';
import Modal from './Modal';

// Small "are you sure?" dialog used before deleting or clearing data.
export default function ConfirmModal({
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  danger = true,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      variant="dialog"
      footer={
        <>
          <button type="button" className="btn btn-soft" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-body">
        <span className="confirm-icon" aria-hidden="true">
          <FiAlertTriangle />
        </span>
        <p className="mb-0">{message}</p>
      </div>
    </Modal>
  );
}
