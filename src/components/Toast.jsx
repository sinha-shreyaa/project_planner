// Purpose: Shows short success / error / info messages from the context.
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

const ICONS = { success: FiCheckCircle, danger: FiAlertCircle, info: FiInfo };

export default function Toast() {
  const { toasts, dismissToast } = useTasks();

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || FiCheckCircle;
        return (
          <div key={toast.id} className={`tf-toast tf-toast-${toast.type}`} role="status">
            <Icon className="tf-toast-icon" aria-hidden="true" />
            <span>{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                className="tf-toast-action"
                onClick={() => {
                  dismissToast(toast.id);
                  toast.action.onClick();
                }}
              >
                {toast.action.label}
              </button>
            )}
            <button type="button" className="tf-toast-dismiss" aria-label="Dismiss notification" onClick={() => dismissToast(toast.id)}>
              <FiX />
            </button>
          </div>
        );
      })}
    </div>
  );
}
