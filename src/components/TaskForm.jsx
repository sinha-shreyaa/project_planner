// Purpose: Add / edit form with validation, project assignment, auto-To Do on create, and subtask builder.
import { useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import { CATEGORIES, PRIORITIES, STATUSES, addDays, formatDate, todayISO, toISODate } from '../utils/taskHelpers';

// The modal footer's Save button points at this id (<button form="task-form">).
export const TASK_FORM_ID = 'task-form';

const emptyValues = (defaultProjectId) => ({
  projectId: defaultProjectId,
  title: '',
  description: '',
  category: 'Work',
  priority: 'Medium',
  status: 'To Do',
  subtasks: [],
  startDate: todayISO(),
  dueDate: toISODate(addDays(new Date(), 2)),
});

const validate = (values) => {
  const errors = {};
  const title = values.title.trim();

  if (!title) errors.title = 'Enter a task title.';
  else if (title.length < 3) errors.title = 'The title needs at least 3 characters.';
  else if (title.length > 80) errors.title = 'Keep the title under 80 characters.';

  if (values.description.length > 500) errors.description = 'Keep the description under 500 characters.';
  if (!values.startDate) errors.startDate = 'Choose a start date.';
  if (!values.dueDate) errors.dueDate = 'Choose a due date.';
  else if (values.startDate && values.dueDate < values.startDate) {
    errors.dueDate = 'The due date can’t be before the start date.';
  }
  return errors;
};

export default function TaskForm({ task, defaults = {}, onSubmit }) {
  const { projects, activeProjectId } = useTasks();
  const [values, setValues] = useState(() =>
    task
      ? {
          projectId: task.projectId || activeProjectId,
          title: task.title,
          description: task.description,
          category: task.category,
          priority: task.priority,
          status: task.status,
          subtasks: Array.isArray(task.subtasks) ? task.subtasks.map((s) => ({ ...s })) : [],
          startDate: task.startDate,
          dueDate: task.dueDate,
        }
      : { ...emptyValues(activeProjectId), ...defaults, status: 'To Do' }
  );
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined, ...(name === 'startDate' ? { dueDate: undefined } : {}) }));
  };

  const addSubtaskItem = () => {
    const title = subtaskDraft.trim().slice(0, 120);
    if (!title) return;
    setValues((current) => ({
      ...current,
      subtasks: [
        ...current.subtasks,
        { id: `ST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title, completed: false },
      ],
    }));
    setSubtaskDraft('');
  };

  const toggleSubtaskItem = (subId) => {
    setValues((current) => ({
      ...current,
      subtasks: current.subtasks.map((s) => (s.id === subId ? { ...s, completed: !s.completed } : s)),
    }));
  };

  const removeSubtaskItem = (subId) => {
    setValues((current) => ({
      ...current,
      subtasks: current.subtasks.filter((s) => s.id !== subId),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (document.activeElement?.id === 'subtask-draft') {
      addSubtaskItem();
      return;
    }
    const found = validate(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    onSubmit({
      ...values,
      status: task ? values.status : 'To Do',
      title: values.title.trim(),
      description: values.description.trim(),
      subtasks: values.subtasks,
    });
  };

  const fieldClass = (name) => `form-control ${errors[name] ? 'is-invalid' : ''}`;

  return (
    <form id={TASK_FORM_ID} onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="task-title" className="form-label">Title</label>
          <input
            id="task-title"
            name="title"
            className={fieldClass('title')}
            value={values.title}
            onChange={handleChange}
            placeholder="e.g. Prepare sprint demo"
            maxLength={80}
            autoFocus
          />
          {errors.title && <div className="invalid-feedback">{errors.title}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="task-description" className="form-label">Description</label>
          <textarea
            id="task-description"
            name="description"
            rows={3}
            className={fieldClass('description')}
            value={values.description}
            onChange={handleChange}
            placeholder="Add any details you’ll need later (optional)"
          />
          <div className="d-flex justify-content-between">
            {errors.description ? <div className="invalid-feedback d-block">{errors.description}</div> : <span />}
            <small className={values.description.length > 500 ? 'text-danger' : 'text-secondary'}>
              {values.description.length}/500
            </small>
          </div>
        </div>

        <div className="col-sm-6">
          <label htmlFor="task-project" className="form-label">Project</label>
          <select id="task-project" name="projectId" className="form-select" value={values.projectId} onChange={handleChange}>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </div>

        {task ? (
          <div className="col-sm-6">
            <label htmlFor="task-status" className="form-label">Status</label>
            <select id="task-status" name="status" className="form-select" value={values.status} onChange={handleChange}>
              {STATUSES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        ) : (
          <div className="col-sm-6">
            <span className="form-label d-block">Status</span>
            <div className="auto-status-box" aria-label="New tasks automatically start in To Do">
              <span className="tf-badge badge-todo">To Do</span>
              <small className="text-secondary">Auto-placed</small>
            </div>
          </div>
        )}

        <div className="col-sm-6">
          <label htmlFor="task-category" className="form-label">Category</label>
          <select id="task-category" name="category" className="form-select" value={values.category} onChange={handleChange}>
            {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="col-sm-6">
          <label htmlFor="task-priority" className="form-label">Priority</label>
          <select id="task-priority" name="priority" className="form-select" value={values.priority} onChange={handleChange}>
            {PRIORITIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="col-sm-6">
          <label htmlFor="task-start" className="form-label">Start date</label>
          <input id="task-start" name="startDate" type="date" className={fieldClass('startDate')} value={values.startDate} onChange={handleChange} />
          {errors.startDate && <div className="invalid-feedback">{errors.startDate}</div>}
        </div>
        <div className="col-sm-6">
          <label htmlFor="task-due" className="form-label">Due date</label>
          <input id="task-due" name="dueDate" type="date" className={fieldClass('dueDate')} value={values.dueDate} onChange={handleChange} />
          {errors.dueDate && <div className="invalid-feedback">{errors.dueDate}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="subtask-draft" className="form-label">
            Subtasks <span className="text-secondary fw-normal">({values.subtasks.length})</span>
          </label>
          <div className="subtask-add-row">
            <input
              id="subtask-draft"
              className="form-control"
              value={subtaskDraft}
              maxLength={120}
              placeholder="Add a checklist item (what needs to be done)"
              onChange={(event) => setSubtaskDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  event.stopPropagation();
                  addSubtaskItem();
                }
              }}
            />
            <button type="button" className="btn btn-soft" onClick={addSubtaskItem}>
              <FiPlus aria-hidden="true" /> Add
            </button>
          </div>
          {values.subtasks.length > 0 && (
            <ul className="subtask-editor-list">
              {values.subtasks.map((sub) => (
                <li key={sub.id} className="subtask-editor-item">
                  <label className="subtask-check-label">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={sub.completed}
                      onChange={() => toggleSubtaskItem(sub.id)}
                    />
                    <span className={sub.completed ? 'is-done' : ''}>{sub.title}</span>
                  </label>
                  <button
                    type="button"
                    className="icon-btn danger"
                    aria-label={`Remove subtask ${sub.title}`}
                    onClick={() => removeSubtaskItem(sub.id)}
                  >
                    <FiX />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {task && (
          <div className="col-12">
            <small className="text-secondary">
              {task.id}, created {formatDate(task.createdDate)}
            </small>
          </div>
        )}
      </div>
    </form>
  );
}
