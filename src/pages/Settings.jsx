// Purpose: Theme, profile, notification preferences and data tools (JSON backup/restore, CSV export, sample data, clear).
import { useEffect, useRef, useState } from 'react';
import { FiDownload, FiMoon, FiRefreshCw, FiSun, FiTrash2, FiUpload } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import ConfirmModal from '../components/ConfirmModal';
import { exportTasksToCSV } from '../utils/exportCSV';
import { exportBackupToJSON, parseAndValidateBackup } from '../utils/exportJSON';
import { getInitials } from '../utils/taskHelpers';

const NOTIFICATION_OPTIONS = [
  { key: 'dueSoon', title: 'Due soon alerts', text: 'Show tasks due within 2 days in the bell menu.' },
  { key: 'overdue', title: 'Overdue alerts', text: 'Show tasks that have passed their due date in the bell menu.' },
];

export default function Settings() {
  const {
    projects, activeProjectId, tasks, theme, setTheme, profile, setProfile,
    notificationPrefs, setNotificationPrefs, clearAllTasks, loadSampleTasks, importBackup, showToast,
  } = useTasks();

  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null); // 'clear' | 'sample' | null
  const [pendingBackup, setPendingBackup] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const isDirty = form.name !== profile.name || form.email !== profile.email || form.role !== profile.role;
  const archivedCount = tasks.filter((t) => t.archived).length;
  const activeCount = tasks.length - archivedCount;

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleProfileSave = (event) => {
    event.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = 'Enter a valid email address.';
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const clean = { name: form.name.trim(), email: form.email.trim(), role: form.role.trim() || 'Member' };
    setProfile(clean);
    setForm(clean);
    showToast('Profile saved');
  };

  const handleThemeChange = (next) => {
    setTheme(next);
    showToast(`${next === 'dark' ? 'Dark' : 'Light'} mode on`, 'info');
  };

  const handleExportCSV = () => {
    const count = exportTasksToCSV(tasks, 'taskflow-tasks.csv', projects);
    showToast(`Exported ${count} ${count === 1 ? 'task' : 'tasks'} to CSV`, 'info');
  };

  const handleExportJSON = () => {
    const { projectCount, taskCount } = exportBackupToJSON({ projects, tasks, activeProjectId });
    showToast(`Exported backup (${projectCount} ${projectCount === 1 ? 'project' : 'projects'}, ${taskCount} ${taskCount === 1 ? 'task' : 'tasks'})`, 'info');
  };

  const handleImportFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseAndValidateBackup(String(reader.result || ''));
      if (!result.ok) {
        showToast(result.error, 'danger');
        return;
      }
      setPendingBackup(result.data);
    };
    reader.onerror = () => {
      showToast('Could not read the selected file.', 'danger');
    };
    reader.readAsText(file);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Everything is saved on this device in your browser.</p>
        </div>
      </div>

      <div className="settings-sheet">
        {/* Appearance */}
        <section className="setting-block">
          <div className="setting-info">
            <h2>Appearance</h2>
            <p>Pick the theme that’s easiest on your eyes. It’s remembered on this device.</p>
          </div>
          <div className="setting-controls">
            <div className="theme-tiles">
              {[
                { value: 'light', label: 'Light', icon: FiSun },
                { value: 'dark', label: 'Dark', icon: FiMoon },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  className={`theme-tile ${theme === value ? 'active' : ''}`}
                  aria-pressed={theme === value}
                  onClick={() => handleThemeChange(value)}
                >
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Profile */}
        <section className="setting-block">
          <div className="setting-info">
            <h2>Profile</h2>
            <p>Your name and role appear in the top bar and the dashboard greeting.</p>
          </div>
          <div className="setting-controls">
            <div className="profile-preview">
              <span className="avatar avatar-lg">{getInitials(profile.name)}</span>
              <div>
                <strong>{profile.name || 'Your name'}</strong>
                <div className="text-secondary small">{profile.role || 'Member'}</div>
              </div>
            </div>
            <form onSubmit={handleProfileSave} noValidate>
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="profile-name" className="form-label">Full name</label>
                  <input id="profile-name" name="name" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={handleProfileChange} />
                  {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>
                <div className="col-md-6">
                  <label htmlFor="profile-email" className="form-label">Email</label>
                  <input id="profile-email" name="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={handleProfileChange} />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>
                <div className="col-12">
                  <label htmlFor="profile-role" className="form-label">Role</label>
                  <input id="profile-role" name="role" className="form-control" value={form.role} onChange={handleProfileChange} placeholder="e.g. Student, Designer" />
                </div>
              </div>
              <div className="d-flex align-items-center gap-3 mt-3">
                <button type="submit" className="btn btn-primary">Save profile</button>
                {isDirty && <span className="text-secondary small">Unsaved changes</span>}
              </div>
            </form>
          </div>
        </section>

        {/* Notifications */}
        <section className="setting-block">
          <div className="setting-info">
            <h2>Notifications</h2>
            <p>Choose which deadline alerts show up in the bell menu.</p>
          </div>
          <div className="setting-controls">
            {NOTIFICATION_OPTIONS.map(({ key, title, text }) => (
              <div className="setting-row" key={key}>
                <label htmlFor={`pref-${key}`}>
                  <span className="setting-title">{title}</span>
                  <span className="setting-desc">{text}</span>
                </label>
                <div className="form-check form-switch m-0">
                  <input
                    id={`pref-${key}`}
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={notificationPrefs[key]}
                    onChange={(event) => setNotificationPrefs((current) => ({ ...current, [key]: event.target.checked }))}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Data */}
        <section className="setting-block">
          <div className="setting-info">
            <h2>Your data</h2>
            <p>
              {projects.length} {projects.length === 1 ? 'project' : 'projects'}, {activeCount} active and {archivedCount} archived {tasks.length === 1 ? 'task' : 'tasks'} are stored in this browser. Nothing is sent to a server.
            </p>
          </div>
          <div className="setting-controls">
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-soft" onClick={handleExportJSON}>
                <FiDownload aria-hidden="true" /> Export JSON
              </button>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => fileInputRef.current?.click()}
              >
                <FiUpload aria-hidden="true" /> Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="d-none"
                aria-label="Import JSON backup file"
                onChange={handleImportFile}
              />
              <button type="button" className="btn btn-soft" onClick={handleExportCSV} disabled={tasks.length === 0}>
                <FiDownload aria-hidden="true" /> Export CSV
              </button>
              <button type="button" className="btn btn-soft" onClick={() => setConfirm('sample')}>
                <FiRefreshCw aria-hidden="true" /> Load sample tasks
              </button>
              <button type="button" className="btn btn-outline-danger" onClick={() => setConfirm('clear')} disabled={tasks.length === 0}>
                <FiTrash2 aria-hidden="true" /> Clear all tasks
              </button>
            </div>
          </div>
        </section>
      </div>

      {pendingBackup && (
        <ConfirmModal
          title="Restore JSON backup?"
          message={`This replaces your current data with ${pendingBackup.projects.length} ${pendingBackup.projects.length === 1 ? 'project' : 'projects'} and ${pendingBackup.tasks.length} ${pendingBackup.tasks.length === 1 ? 'task' : 'tasks'} (including subtasks and archived items).`}
          confirmLabel="Restore backup"
          danger={false}
          onCancel={() => setPendingBackup(null)}
          onConfirm={() => {
            importBackup(pendingBackup);
            setPendingBackup(null);
          }}
        />
      )}
      {confirm === 'clear' && (
        <ConfirmModal
          title="Clear all tasks?"
          message={`All ${tasks.length} tasks (active and archived) will be permanently deleted from this browser. Your projects will stay intact.`}
          confirmLabel="Clear all tasks"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            clearAllTasks();
            setConfirm(null);
          }}
        />
      )}
      {confirm === 'sample' && (
        <ConfirmModal
          title="Load sample tasks?"
          message="This restores the 2 default projects, sets the active project, and replaces your tasks with the sample set."
          confirmLabel="Replace with samples"
          danger={false}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            loadSampleTasks();
            setConfirm(null);
          }}
        />
      )}
    </>
  );
}
