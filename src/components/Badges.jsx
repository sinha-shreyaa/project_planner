// Purpose: Small labels for status, priority, category and project.
import { FiTag } from 'react-icons/fi';

const STATUS_CLASS = {
  'To Do': 'badge-todo',
  'Progress (Doing)': 'badge-progress',
  Review: 'badge-review',
  Done: 'badge-done',
};

export function StatusBadge({ status }) {
  return <span className={`tf-badge ${STATUS_CLASS[status] || 'badge-todo'}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`tf-badge priority-${priority.toLowerCase()}`}>
      <i className={`dot dot-${priority.toLowerCase()}`} aria-hidden="true" />
      {priority}
    </span>
  );
}

export function CategoryTag({ category }) {
  return (
    <span className="category-tag">
      <FiTag aria-hidden="true" /> {category}
    </span>
  );
}

export function ProjectBadge({ project }) {
  if (!project) return null;
  return (
    <span className="project-badge">
      <i className="project-dot" style={{ background: project.color }} aria-hidden="true" />
      {project.name}
    </span>
  );
}
