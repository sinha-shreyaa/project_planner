// Purpose: Read-only task drawer with quick status change, interactive subtasks, archive/restore, edit and delete.
import { FiArchive, FiEdit2, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import Modal from './Modal';
import { CategoryTag, PriorityBadge, ProjectBadge } from './Badges';
import { useTasks } from '../context/TaskContext';
import { STATUSES, formatDate, getDueLabel, getDueTone, getSubtaskProgress } from '../utils/taskHelpers';

function Detail({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

// Read-only task view (in the side drawer) with quick status buttons and subtask checklist.
export default function TaskDetailsModal({ task, onClose, onEdit, onDelete }) {
  const { projects, changeStatus, toggleSubtask, archiveTask, restoreTask } = useTasks();
  const project = projects.find((p) => p.id === task.projectId);
  const subtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
  const sub = getSubtaskProgress(task);
  const subPercent = sub.total > 0 ? Math.round((sub.done / sub.total) * 100) : 0;

  return (
    <Modal
      title="Task details"
      variant="drawer"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-soft text-danger me-auto" onClick={() => onDelete(task)}>
            <FiTrash2 aria-hidden="true" /> Delete
          </button>
          {task.archived ? (
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => {
                restoreTask(task.id);
                onClose();
              }}
            >
              <FiRotateCcw aria-hidden="true" /> Restore
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => {
                archiveTask(task.id);
                onClose();
              }}
            >
              <FiArchive aria-hidden="true" /> Archive
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={() => onEdit(task)}>
            <FiEdit2 aria-hidden="true" /> Edit task
          </button>
        </>
      }
    >
      <div className="detail-meta-top">
        <span className="detail-id">{task.id}</span>
        {project && <ProjectBadge project={project} />}
        {task.archived && <span className="tf-badge badge-todo">Archived</span>}
      </div>
      <h3 className="detail-title">{task.title}</h3>
      <p className={`detail-description ${task.description ? '' : 'text-secondary'}`}>
        {task.description || 'No description added.'}
      </p>

      <div className="move" role="group" aria-label="Change status">
        <span className="move-label">Status</span>
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            className={`move-chip ${task.status === status ? 'active' : ''}`}
            aria-pressed={task.status === status}
            onClick={() => task.status !== status && changeStatus(task.id, status)}
          >
            {status}
          </button>
        ))}
      </div>

      {subtasks.length > 0 && (
        <section className="detail-subtasks" aria-label="Subtasks">
          <div className="detail-subtasks-head">
            <h4>Subtasks</h4>
            <span className="text-secondary small">
              {sub.done}/{sub.total} done
            </span>
          </div>
          <div className="subtask-bar" role="progressbar" aria-valuenow={subPercent} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${subPercent}%` }} />
          </div>
          <ul className="subtask-list">
            {subtasks.map((item) => (
              <li key={item.id}>
                <label className="subtask-check-label">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={item.completed}
                    onChange={() => toggleSubtask(task.id, item.id)}
                  />
                  <span className={item.completed ? 'is-done' : ''}>{item.title}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="detail-grid">
        <Detail label="Priority"><PriorityBadge priority={task.priority} /></Detail>
        <Detail label="Category"><CategoryTag category={task.category} /></Detail>
        <Detail label="Start date">{formatDate(task.startDate)}</Detail>
        <Detail label="Due date">
          {formatDate(task.dueDate)}
          <span className={`due-chip due-${getDueTone(task)} ms-2`}>{getDueLabel(task)}</span>
        </Detail>
        <Detail label="Created">{formatDate(task.createdDate)}</Detail>
        {task.completedDate && <Detail label="Completed">{formatDate(task.completedDate)}</Detail>}
      </dl>
    </Modal>
  );
}
