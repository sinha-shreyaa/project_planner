// Purpose: Compact task line for dashboard lists and the calendar, with optional tick-to-complete.
import { FiCheck } from 'react-icons/fi';

// Compact row for dashboard lists and the calendar side panel.
// Pass `onToggle` to show a tick circle that completes the task.
export default function TaskRow({ task, subtitle, right, onClick, onToggle }) {
  return (
    <div className="task-row">
      {onToggle ? (
        <button
          type="button"
          className="check"
          aria-label={`Mark ${task.title} as completed`}
          title="Mark as completed"
          onClick={() => onToggle(task)}
        >
          <FiCheck />
        </button>
      ) : (
        <i className={`dot dot-${task.priority.toLowerCase()}`} title={`${task.priority} priority`} />
      )}
      <button type="button" className="task-row-body" onClick={() => onClick(task)}>
        <span className="task-row-title">{task.title}</span>
        {subtitle && <span className="task-row-sub">{subtitle}</span>}
      </button>
      {right}
    </div>
  );
}
