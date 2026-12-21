// Purpose: Archive page listing archived tasks with view, restore and permanent delete actions.
import { useMemo } from 'react';
import { FiArchive, FiCheckSquare, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import { CategoryTag, PriorityBadge, ProjectBadge, StatusBadge } from '../components/Badges';
import EmptyState from '../components/EmptyState';
import { formatDate, getSubtaskProgress } from '../utils/taskHelpers';

export default function Archive() {
  const { tasks, projects, restoreTask } = useTasks();
  const { openView, askDelete, modals } = useTaskModals();

  const archivedTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.archived)
        .sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
    [tasks]
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Archive</h1>
          <p className="page-sub">
            {archivedTasks.length} archived {archivedTasks.length === 1 ? 'task' : 'tasks'}. Archived tasks are hidden from boards, Dashboard, Calendar, and alerts.
          </p>
        </div>
      </div>

      {archivedTasks.length === 0 ? (
        <EmptyState
          icon={FiArchive}
          title="No archived tasks"
          text="Use the archive button on any task card or inside the task details drawer to keep finished or paused work out of sight."
        />
      ) : (
        <div className="archive-list">
          {archivedTasks.map((task) => {
            const project = projects.find((p) => p.id === task.projectId);
            const sub = getSubtaskProgress(task);
            return (
              <article key={task.id} className={`archive-row prio-${task.priority.toLowerCase()}`}>
                <div className="archive-main">
                  <div className="ti-title-row">
                    <button type="button" className="ti-title" onClick={() => openView(task)}>
                      {task.title}
                    </button>
                    {sub.total > 0 && (
                      <span className={`subtask-pill ${sub.done === sub.total ? 'is-complete' : ''}`}>
                        <FiCheckSquare aria-hidden="true" /> {sub.done}/{sub.total}
                      </span>
                    )}
                  </div>
                  {task.description && <p className="ti-desc">{task.description}</p>}
                  <div className="archive-meta">
                    {project && <ProjectBadge project={project} />}
                    <CategoryTag category={task.category} />
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                    <span className="text-secondary small">Due {formatDate(task.dueDate, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>
                <div className="archive-actions">
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => restoreTask(task.id)}
                  >
                    <FiRotateCcw aria-hidden="true" /> Restore
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => askDelete(task)}
                  >
                    <FiTrash2 aria-hidden="true" /> Delete permanently
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modals}
    </>
  );
}
