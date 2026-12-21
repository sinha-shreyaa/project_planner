// Purpose: One Kanban column that accepts dropped cards and lists its tasks.
import { useState } from 'react';
import EmptyState from './EmptyState';
import TaskCard from './TaskCard';

export default function KanbanColumn({ status, tasks, onDropTask, onView, onEdit, onDelete }) {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (event) => {
    event.preventDefault(); // required to allow dropping
    event.dataTransfer.dropEffect = 'move';
    setIsOver(true);
  };

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsOver(false);
    const taskId = event.dataTransfer.getData('text/plain');
    if (taskId) onDropTask(taskId, status);
  };

  const slug = status.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const headingId = `col-head-${slug}`;

  return (
    <section
      className={`kanban-col kanban-col-${slug} ${isOver ? 'is-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-labelledby={headingId}
    >
      <header className="kanban-col-header">
        <i className="col-stage-dot" aria-hidden="true" />
        <h2 id={headingId}>{status}</h2>
        <span className="kanban-count">{tasks.length}</span>
      </header>

      <div className="kanban-list">
        {tasks.length === 0 ? (
          <EmptyState compact title="Empty" text="No tasks in this stage." />
        ) : (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} variant="board" onView={onView} onEdit={onEdit} onDelete={onDelete} />
          ))
        )}
      </div>
    </section>
  );
}
