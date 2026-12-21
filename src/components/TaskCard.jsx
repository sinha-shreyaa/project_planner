// Purpose: A task as a list row (My Tasks) or a draggable card (Kanban board).
import { useState } from 'react';
import { FiArchive, FiCalendar, FiCheck, FiCheckSquare, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import { CategoryTag, PriorityBadge, ProjectBadge, StatusBadge } from './Badges';
import { DONE_STATUS, STATUSES, formatDate, getDueLabel, getDueTone, getSubtaskProgress } from '../utils/taskHelpers';

function DragGrip() {
  return (
    <svg className="drag-grip" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <circle cx="5.5" cy="3.5" r="1.2" />
      <circle cx="10.5" cy="3.5" r="1.2" />
      <circle cx="5.5" cy="8" r="1.2" />
      <circle cx="10.5" cy="8" r="1.2" />
      <circle cx="5.5" cy="12.5" r="1.2" />
      <circle cx="10.5" cy="12.5" r="1.2" />
    </svg>
  );
}

/**
 * variant="row"   -> one line in the My Tasks list (tick circle, details, actions)
 * variant="board" -> draggable card on the Kanban board (priority badge, drag grip, status dropdown)
 */
export default function TaskCard({ task, variant = 'row', showProject = false, onView, onEdit, onDelete }) {
  const { changeStatus, archiveTask, projects } = useTasks();
  const [dragging, setDragging] = useState(false);
  const isDone = task.status === DONE_STATUS;
  const priorityClass = `prio-${task.priority.toLowerCase()}`;
  const sub = getSubtaskProgress(task);
  const project = showProject ? projects.find((p) => p.id === task.projectId) : null;

  const actions = (
    <div className="ti-actions">
      <button type="button" className="icon-btn" title="Edit task" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}>
        <FiEdit2 />
      </button>
      <button type="button" className="icon-btn" title="Archive task" aria-label={`Archive ${task.title}`} onClick={() => archiveTask(task.id)}>
        <FiArchive />
      </button>
      <button type="button" className="icon-btn danger" title="Delete task" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}>
        <FiTrash2 />
      </button>
    </div>
  );

  if (variant === 'board') {
    const handleDragStart = (event) => {
      event.dataTransfer.setData('text/plain', task.id);
      event.dataTransfer.effectAllowed = 'move';
      setDragging(true);
    };

    return (
      <article
        className={`board-card ${priorityClass} ${isDone ? 'is-done' : ''} ${dragging ? 'is-dragging' : ''}`}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={() => setDragging(false)}
      >
        <div className="board-card-head">
          <button type="button" className="ti-title" onClick={() => onView(task)}>
            {task.title}
          </button>
          <DragGrip />
        </div>
        {task.description && <p className="ti-desc">{task.description}</p>}
        <div className="board-meta">
          <PriorityBadge priority={task.priority} />
          <CategoryTag category={task.category} />
          {sub.total > 0 && (
            <span className={`subtask-pill ${sub.done === sub.total ? 'is-complete' : ''}`} title="Subtasks completed">
              <FiCheckSquare aria-hidden="true" /> {sub.done}/{sub.total}
            </span>
          )}
          <span className={`due-text due-${getDueTone(task)}`}>
            <FiCalendar aria-hidden="true" /> {formatDate(task.dueDate, { month: 'short', day: 'numeric' })}
          </span>
        </div>
        <div className="board-foot">
          <select
            className="form-select form-select-sm status-select"
            aria-label={`Status for ${task.title}`}
            value={task.status}
            onChange={(event) => changeStatus(task.id, event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          {actions}
        </div>
      </article>
    );
  }

  return (
    <article className={`task-item ${priorityClass} ${isDone ? 'is-done' : ''}`}>
      <button
        type="button"
        className={`check ${isDone ? 'is-checked' : ''}`}
        aria-pressed={isDone}
        aria-label={isDone ? `Reopen ${task.title}` : `Mark ${task.title} as Done`}
        title={isDone ? 'Reopen task' : 'Mark as Done'}
        onClick={() => changeStatus(task.id, isDone ? 'To Do' : DONE_STATUS)}
      >
        <FiCheck />
      </button>

      <div className="ti-main">
        <div className="ti-title-row">
          <button type="button" className="ti-title" onClick={() => onView(task)}>
            {task.title}
          </button>
          {sub.total > 0 && (
            <span className={`subtask-pill ${sub.done === sub.total ? 'is-complete' : ''}`} title="Subtasks completed">
              <FiCheckSquare aria-hidden="true" /> {sub.done}/{sub.total}
            </span>
          )}
        </div>
        {task.description && <p className="ti-desc">{task.description}</p>}
        {project && <div className="mt-1"><ProjectBadge project={project} /></div>}
      </div>

      <div className="ti-meta">
        <div className="ti-cat"><CategoryTag category={task.category} /></div>
        <div className="ti-pri"><PriorityBadge priority={task.priority} /></div>
        <div className={`ti-due due-${getDueTone(task)}`}>
          <span>{formatDate(task.dueDate, { month: 'short', day: 'numeric' })}</span>
          <small>{getDueLabel(task)}</small>
        </div>
        <div className="ti-status"><StatusBadge status={task.status} /></div>
      </div>

      {actions}
    </article>
  );
}
