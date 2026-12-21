// Purpose: Builds a safe CSV from tasks and downloads it in the browser.
// Turns an array of tasks into a CSV file and downloads it in the browser.
import { getSubtaskProgress } from './taskHelpers';

const COLUMNS = [
  ['Task ID', (task) => task.id],
  ['Project', (task, projectMap) => projectMap.get(task.projectId) || task.projectId || ''],
  ['Title', (task) => task.title],
  ['Description', (task) => task.description],
  ['Category', (task) => task.category],
  ['Priority', (task) => task.priority],
  ['Status', (task) => task.status],
  ['Subtasks', (task) => {
    const { done, total } = getSubtaskProgress(task);
    return total > 0 ? `${done}/${total}` : '';
  }],
  ['Archived', (task) => (task.archived ? 'Yes' : 'No')],
  ['Start Date', (task) => task.startDate],
  ['Due Date', (task) => task.dueDate],
  ['Created Date', (task) => task.createdDate],
];

const escapeCell = (value) => {
  let text = String(value ?? '');
  // Stop spreadsheet apps from running text that starts like a formula.
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const tasksToCSV = (tasks, projects = []) => {
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));
  const header = COLUMNS.map(([label]) => label).join(',');
  const rows = tasks.map((task) => COLUMNS.map(([, getter]) => escapeCell(getter(task, projectMap))).join(','));
  return [header, ...rows].join('\r\n');
};

export const exportTasksToCSV = (tasks, filename = 'taskflow-tasks.csv', projects = []) => {
  // The BOM makes Excel read the file as UTF-8.
  const blob = new Blob(['\uFEFF', tasksToCSV(tasks, projects)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return tasks.length;
};
