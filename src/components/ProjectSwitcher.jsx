// Purpose: Switch, create, rename and delete projects from the desktop sidebar or Kanban header.
import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiChevronDown, FiEdit2, FiFolder, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import { PROJECT_COLORS } from '../utils/taskHelpers';
import Modal from './Modal';
import ConfirmModal from './ConfirmModal';

function ProjectFormModal({ initial, title, confirmLabel, onSubmit, onClose }) {
  const [name, setName] = useState(initial?.name || '');
  const [color, setColor] = useState(initial?.color || PROJECT_COLORS[0]);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a project name.');
      return;
    }
    if (trimmed.length > 40) {
      setError('Keep the project name under 40 characters.');
      return;
    }
    onSubmit({ name: trimmed, color });
    onClose();
  };

  return (
    <Modal
      title={title}
      variant="dialog"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-soft" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="project-form" className="btn btn-primary">
            {confirmLabel}
          </button>
        </>
      }
    >
      <form id="project-form" onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label htmlFor="project-name-input" className="form-label">Project name</label>
          <input
            id="project-name-input"
            className={`form-control ${error ? 'is-invalid' : ''}`}
            value={name}
            maxLength={40}
            autoFocus
            placeholder="e.g. Website Redesign"
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
          />
          {error && <div className="invalid-feedback">{error}</div>}
        </div>
        <div>
          <span className="form-label d-block">Color</span>
          <div className="color-swatches" role="radiogroup" aria-label="Project color">
            {PROJECT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                role="radio"
                aria-checked={color === hex}
                aria-label={`Color ${hex}`}
                className={`color-swatch ${color === hex ? 'active' : ''}`}
                style={{ '--swatch': hex }}
                onClick={() => setColor(hex)}
              >
                {color === hex && <FiCheck aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function ProjectSwitcher({ variant = 'header' }) {
  const {
    projects,
    activeProject,
    activeProjectId,
    setActiveProjectId,
    tasks,
    addProject,
    renameProject,
    deleteProject,
  } = useTasks();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState(null); // { type: 'create' | 'rename' | 'delete', project? }
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleClick = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setMenuOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const canDelete = projects.length > 1;
  const target = dialog?.project || activeProject;
  const fallback = target ? projects.find((p) => p.id !== target.id) : null;
  const targetTaskCount = target ? tasks.filter((t) => t.projectId === target.id).length : 0;

  const modals =
    dialog?.type === 'create' ? (
      <ProjectFormModal
        title="New project"
        confirmLabel="Create project"
        onClose={() => setDialog(null)}
        onSubmit={(values) => addProject(values)}
      />
    ) : dialog?.type === 'rename' && target ? (
      <ProjectFormModal
        initial={target}
        title="Rename project"
        confirmLabel="Save project"
        onClose={() => setDialog(null)}
        onSubmit={(values) => renameProject(target.id, values)}
      />
    ) : dialog?.type === 'delete' && target && fallback ? (
      <ConfirmModal
        title={`Delete “${target.name}”?`}
        message={
          targetTaskCount > 0
            ? `This project has ${targetTaskCount} ${targetTaskCount === 1 ? 'task' : 'tasks'}. They will be moved to “${fallback.name}” rather than deleted.`
            : `This project has no tasks and will be removed.`
        }
        confirmLabel="Delete project"
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          deleteProject(target.id);
          setDialog(null);
        }}
      />
    ) : null;

  if (variant === 'sidebar') {
    return (
      <div className="rail-project-wrap" ref={wrapRef}>
        <button
          type="button"
          className="rail-project-btn"
          aria-label={`Active project: ${activeProject?.name}. Switch projects`}
          aria-expanded={menuOpen}
          title={`Project: ${activeProject?.name}`}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="project-dot" style={{ background: activeProject?.color }} aria-hidden="true" />
          <FiFolder className="rail-project-icon" aria-hidden="true" />
        </button>

        {menuOpen && (
          <div className="project-popover panel panel-float" role="menu" aria-label="Projects">
            <div className="project-popover-title">Projects</div>
            <ul className="project-popover-list">
              {projects.map((project) => {
                const count = tasks.filter((t) => !t.archived && t.projectId === project.id).length;
                const isActive = project.id === activeProjectId;
                return (
                  <li key={project.id}>
                    <button
                      type="button"
                      className={`project-popover-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setActiveProjectId(project.id);
                        setMenuOpen(false);
                      }}
                    >
                      <span className="project-dot" style={{ background: project.color }} aria-hidden="true" />
                      <span className="project-popover-name">{project.name}</span>
                      <span className="project-popover-count">{count}</span>
                      {isActive && <FiCheck className="project-popover-check" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="project-popover-actions">
              <button
                type="button"
                className="project-popover-action"
                onClick={() => {
                  setMenuOpen(false);
                  setDialog({ type: 'create' });
                }}
              >
                <FiPlus aria-hidden="true" /> New project
              </button>
              <button
                type="button"
                className="project-popover-action"
                onClick={() => {
                  setMenuOpen(false);
                  setDialog({ type: 'rename', project: activeProject });
                }}
              >
                <FiEdit2 aria-hidden="true" /> Rename active
              </button>
              <button
                type="button"
                className="project-popover-action text-danger"
                disabled={!canDelete}
                title={!canDelete ? 'At least one project is required' : 'Delete active project'}
                onClick={() => {
                  setMenuOpen(false);
                  setDialog({ type: 'delete', project: activeProject });
                }}
              >
                <FiTrash2 aria-hidden="true" /> Delete active
              </button>
            </div>
          </div>
        )}
        {modals}
      </div>
    );
  }

  return (
    <div className="project-switcher" ref={wrapRef}>
      <div className="project-select-wrap">
        <button
          type="button"
          className="project-trigger"
          aria-expanded={menuOpen}
          aria-label={`Select project, current: ${activeProject?.name}`}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="project-dot" style={{ background: activeProject?.color }} aria-hidden="true" />
          <span className="project-trigger-name">{activeProject?.name}</span>
          <FiChevronDown aria-hidden="true" />
        </button>

        {menuOpen && (
          <div className="project-dropdown panel panel-float" role="menu" aria-label="Switch project">
            <ul className="project-popover-list">
              {projects.map((project) => {
                const count = tasks.filter((t) => !t.archived && t.projectId === project.id).length;
                const isActive = project.id === activeProjectId;
                return (
                  <li key={project.id}>
                    <button
                      type="button"
                      className={`project-popover-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setActiveProjectId(project.id);
                        setMenuOpen(false);
                      }}
                    >
                      <span className="project-dot" style={{ background: project.color }} aria-hidden="true" />
                      <span className="project-popover-name">{project.name}</span>
                      <span className="project-popover-count">{count}</span>
                      {isActive && <FiCheck className="project-popover-check" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="project-popover-actions">
              <button
                type="button"
                className="project-popover-action"
                onClick={() => {
                  setMenuOpen(false);
                  setDialog({ type: 'create' });
                }}
              >
                <FiPlus aria-hidden="true" /> New project
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        className="icon-btn bordered"
        title="New project"
        aria-label="New project"
        onClick={() => setDialog({ type: 'create' })}
      >
        <FiPlus />
      </button>
      <button
        type="button"
        className="icon-btn bordered"
        title="Rename project"
        aria-label={`Rename ${activeProject?.name}`}
        onClick={() => setDialog({ type: 'rename', project: activeProject })}
      >
        <FiEdit2 />
      </button>
      <button
        type="button"
        className="icon-btn bordered danger"
        disabled={!canDelete}
        title={!canDelete ? 'At least one project is required' : `Delete ${activeProject?.name}`}
        aria-label={`Delete ${activeProject?.name}`}
        onClick={() => setDialog({ type: 'delete', project: activeProject })}
      >
        <FiTrash2 />
      </button>

      {modals}
    </div>
  );
}
