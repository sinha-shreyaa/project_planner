// Purpose: Four-column project-scoped board; drag cards or use the status menu to change status.
import { FiInbox, FiPlus } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import KanbanColumn from '../components/KanbanColumn';
import ProjectSwitcher from '../components/ProjectSwitcher';
import EmptyState from '../components/EmptyState';
import { STATUSES } from '../utils/taskHelpers';

export default function KanbanBoard() {
  const { tasks, activeProjectId, activeProject, changeStatus } = useTasks();
  const { openAdd, openEdit, openView, askDelete, modals } = useTaskModals();

  const projectTasks = tasks.filter((task) => !task.archived && task.projectId === activeProjectId);

  // Called when a card is dropped on a column.
  const handleDropTask = (taskId, status) => {
    const task = projectTasks.find((item) => item.id === taskId);
    if (task && task.status !== status) changeStatus(taskId, status);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Kanban Board</h1>
          <p className="page-sub">
            {activeProject?.name}: {projectTasks.length} active {projectTasks.length === 1 ? 'task' : 'tasks'}. Drag cards between columns or use each card’s status menu.
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <ProjectSwitcher variant="header" />
          <span className="header-divider" aria-hidden="true" />
          <button type="button" className="btn btn-primary" onClick={() => openAdd({ projectId: activeProjectId })}>
            <FiPlus aria-hidden="true" /> New task
          </button>
        </div>
      </div>

      {projectTasks.length === 0 ? (
        <EmptyState
          icon={FiInbox}
          title="This board is empty"
          text="Add your first task to start organizing this project across all four stages."
        >
          <button type="button" className="btn btn-primary" onClick={() => openAdd({ projectId: activeProjectId })}>
            <FiPlus aria-hidden="true" /> Add a task
          </button>
        </EmptyState>
      ) : (
        <div className="kanban">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={projectTasks.filter((task) => task.status === status)}
              onDropTask={handleDropTask}
              onView={openView}
              onEdit={openEdit}
              onDelete={askDelete}
            />
          ))}
        </div>
      )}

      {modals}
    </>
  );
}
