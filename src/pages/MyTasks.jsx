// Purpose: Full task management list with project scope toggle, search, filters, sorting and CSV export.
import { useMemo, useState } from 'react';
import { FiDownload, FiFilter, FiInbox, FiPlus } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import ProjectScopeToggle from '../components/ProjectScopeToggle';
import EmptyState from '../components/EmptyState';
import { exportTasksToCSV } from '../utils/exportCSV';
import { STATUSES, filterAndSortTasks } from '../utils/taskHelpers';

const DEFAULT_FILTERS = { status: 'All', priority: 'All', category: 'All', sort: 'due-asc' };

export default function MyTasks() {
  const { tasks, projects, activeProjectId, projectScope, search, setSearch, showToast, loadSampleTasks } = useTasks();
  const { openAdd, openEdit, openView, askDelete, modals } = useTaskModals();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const scopedTasks = useMemo(
    () => tasks.filter((t) => !t.archived && (projectScope === 'all' || t.projectId === activeProjectId)),
    [tasks, projectScope, activeProjectId]
  );

  const visibleTasks = useMemo(
    () => filterAndSortTasks(scopedTasks, { search, ...filters }),
    [scopedTasks, search, filters]
  );

  // Numbers shown on the status tabs.
  const counts = useMemo(() => {
    const map = { All: scopedTasks.length };
    STATUSES.forEach((status) => {
      map[status] = scopedTasks.filter((t) => t.status === status).length;
    });
    return map;
  }, [scopedTasks]);

  const handleFilterChange = (name, value) => setFilters((current) => ({ ...current, [name]: value }));

  const handleExport = () => {
    const count = exportTasksToCSV(visibleTasks, 'taskflow-tasks.csv', projects);
    showToast(`Exported ${count} ${count === 1 ? 'task' : 'tasks'} to CSV`, 'info');
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-sub">
            Showing {visibleTasks.length} of {scopedTasks.length} active {scopedTasks.length === 1 ? 'task' : 'tasks'}
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <ProjectScopeToggle />
          <button type="button" className="btn btn-soft" onClick={handleExport} disabled={visibleTasks.length === 0}>
            <FiDownload aria-hidden="true" /> Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openAdd()}>
            <FiPlus aria-hidden="true" /> New task
          </button>
        </div>
      </div>

      <TaskFilters filters={filters} counts={counts} onChange={handleFilterChange} onReset={() => setFilters(DEFAULT_FILTERS)} />

      {scopedTasks.length === 0 ? (
        <EmptyState icon={FiInbox} title="No active tasks" text="Create your first task, or load a realistic sample set to explore the app.">
          <button type="button" className="btn btn-primary" onClick={() => openAdd()}>
            <FiPlus aria-hidden="true" /> Add your first task
          </button>
          <button type="button" className="btn btn-soft" onClick={loadSampleTasks}>
            Load sample tasks
          </button>
        </EmptyState>
      ) : visibleTasks.length === 0 ? (
        <EmptyState icon={FiFilter} title="No tasks match" text="Try a different search term or clear the filters.">
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              setSearch('');
              setFilters(DEFAULT_FILTERS);
            }}
          >
            Clear search and filters
          </button>
        </EmptyState>
      ) : (
        <div className="task-list">
          <div className="task-list-head" aria-hidden="true">
            <span />
            <span>Task</span>
            <span>Category</span>
            <span>Priority</span>
            <span>Due</span>
            <span>Status</span>
            <span />
          </div>
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              showProject={projectScope === 'all'}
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
