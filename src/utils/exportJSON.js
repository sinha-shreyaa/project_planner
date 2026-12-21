// Purpose: Exports and validates full JSON backups (projects, activeProjectId, tasks, subtasks, archive).
import { sanitizeProjects, sanitizeTasks, todayISO } from './taskHelpers';

export const exportBackupToJSON = ({ projects, tasks, activeProjectId }) => {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    projects,
    activeProjectId,
    tasks,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `taskflow-backup-${todayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return { projectCount: projects.length, taskCount: tasks.length };
};

export const parseAndValidateBackup = (rawText) => {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup file must contain a JSON object.' };
  }

  if (!Array.isArray(parsed.projects) || parsed.projects.length === 0) {
    return { ok: false, error: 'Backup must include a non-empty "projects" list.' };
  }

  if (!Array.isArray(parsed.tasks)) {
    return { ok: false, error: 'Backup must include a "tasks" list.' };
  }

  const cleanProjects = sanitizeProjects(parsed.projects);
  if (!cleanProjects || cleanProjects.length === 0) {
    return { ok: false, error: 'No valid projects were found in the backup file.' };
  }

  const validIds = cleanProjects.map((project) => project.id);
  const cleanTasks = sanitizeTasks(parsed.tasks, cleanProjects[0].id, validIds);
  if (cleanTasks === null) {
    return { ok: false, error: 'Tasks list in the backup file could not be read.' };
  }

  const activeProjectId = validIds.includes(parsed.activeProjectId)
    ? parsed.activeProjectId
    : cleanProjects[0].id;

  return {
    ok: true,
    data: {
      projects: cleanProjects,
      tasks: cleanTasks,
      activeProjectId,
    },
  };
};
