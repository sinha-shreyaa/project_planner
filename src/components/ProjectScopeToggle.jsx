// Purpose: Compact toggle between All Projects and the active project on Dashboard, My Tasks and Calendar.
import { useTasks } from '../context/TaskContext';

export default function ProjectScopeToggle() {
  const { projectScope, setProjectScope, activeProject } = useTasks();

  return (
    <div className="scope-toggle" role="group" aria-label="Project view scope">
      <button
        type="button"
        className={`scope-btn ${projectScope === 'all' ? 'active' : ''}`}
        aria-pressed={projectScope === 'all'}
        onClick={() => setProjectScope('all')}
      >
        All Projects
      </button>
      <button
        type="button"
        className={`scope-btn ${projectScope === 'active' ? 'active' : ''}`}
        aria-pressed={projectScope === 'active'}
        onClick={() => setProjectScope('active')}
      >
        <span className="project-dot" style={{ background: activeProject?.color }} aria-hidden="true" />
        <span className="scope-btn-name">{activeProject?.name}</span>
      </button>
    </div>
  );
}
