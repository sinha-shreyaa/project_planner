// Purpose: Pure helpers: constants, date maths, filtering, dashboard statistics, validation and sample data.
// Shared constants and helper functions for working with tasks.

export const STATUSES = ['To Do', 'Progress (Doing)', 'Review', 'Done'];
export const DONE_STATUS = 'Done';
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const CATEGORIES = ['Work', 'Personal', 'Study', 'Health', 'Finance', 'Other'];

export const PROJECT_COLORS = ['#2b59c3', '#14866a', '#b86b11', '#c23b3b', '#4f46e5', '#475569'];

const LEGACY_STATUS_MAP = {
  'In Progress': 'Progress (Doing)',
  Completed: 'Done',
};

// Maps legacy 3-stage status names to the 4-stage workflow.
export const normalizeStatus = (status) => {
  const mapped = LEGACY_STATUS_MAP[status] || status;
  return STATUSES.includes(mapped) ? mapped : 'To Do';
};

/* ------------------------------------------------------------------ */
/* Dates (stored as "YYYY-MM-DD" strings so they never shift timezone) */
/* ------------------------------------------------------------------ */

export const toISODate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const todayISO = () => toISODate(new Date());

export const parseISODate = (value) => {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
};

export const addDays = (date, amount) => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};

export const formatDate = (value, options) => {
  const date = parseISODate(value);
  if (!date) return '—';
  return date.toLocaleDateString(undefined, options || { month: 'short', day: 'numeric', year: 'numeric' });
};

// Whole days between today and the given date (negative = in the past).
export const daysUntil = (isoDate) => {
  const target = parseISODate(isoDate);
  const today = parseISODate(todayISO());
  if (!target) return 0;
  return Math.round((target - today) / 86400000);
};

export const isOverdue = (task) => task.status !== DONE_STATUS && daysUntil(task.dueDate) < 0;

export const getDueTone = (task) => {
  if (task.status === DONE_STATUS) return 'done';
  const days = daysUntil(task.dueDate);
  if (days < 0) return 'overdue';
  if (days <= 2) return 'soon';
  return 'later';
};

export const getDueLabel = (task) => {
  if (task.status === DONE_STATUS) return 'Done';
  const days = daysUntil(task.dueDate);
  if (days < 0) return `Overdue by ${-days} ${-days === 1 ? 'day' : 'days'}`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const getInitials = (name = '') => {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
  return letters || 'U';
};

/* ------------------------------------------------------------------ */
/* Projects & subtasks                                                 */
/* ------------------------------------------------------------------ */

export const nextProjectId = (projects) => {
  const max = projects.reduce((highest, project) => Math.max(highest, idNumber(project)), 100);
  return `PRJ-${max + 1}`;
};

export const getDefaultProjects = () => [
  { id: 'PRJ-101', name: 'Product Launch', color: '#2b59c3', createdAt: todayISO() },
  { id: 'PRJ-102', name: 'Personal & Growth', color: '#14866a', createdAt: todayISO() },
];

export const sanitizeProjects = (value) => {
  if (!Array.isArray(value)) return null;

  const clean = [];
  value.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const name = typeof item.name === 'string' ? item.name.trim().slice(0, 40) : '';
    if (!name) return;

    const project = {
      id: item.id ? String(item.id) : '',
      name,
      color: PROJECT_COLORS.includes(item.color) ? item.color : PROJECT_COLORS[0],
      createdAt: parseISODate(item.createdAt) ? item.createdAt : todayISO(),
    };

    if (!project.id || clean.some((existing) => existing.id === project.id)) {
      project.id = nextProjectId(clean);
    }
    clean.push(project);
  });

  return clean.length > 0 ? clean : null;
};

export const sanitizeSubtasks = (value) => {
  if (!Array.isArray(value)) return [];

  const clean = [];
  value.forEach((item, index) => {
    if (!item || typeof item !== 'object') return;
    const title = typeof item.title === 'string' ? item.title.trim().slice(0, 120) : '';
    if (!title) return;

    let id = item.id ? String(item.id) : `ST-${index + 1}`;
    if (clean.some((existing) => existing.id === id)) {
      id = `ST-${clean.length + 1}-${Date.now()}`;
    }
    clean.push({ id, title, completed: Boolean(item.completed) });
  });
  return clean;
};

export const getSubtaskProgress = (task) => {
  const list = Array.isArray(task?.subtasks) ? task.subtasks : [];
  const done = list.filter((sub) => sub.completed).length;
  return { done, total: list.length };
};

/* ------------------------------------------------------------------ */
/* Task creation / validation                                          */
/* ------------------------------------------------------------------ */

const idNumber = (task) => parseInt(String(task.id).replace(/\D/g, ''), 10) || 0;

// IDs look like TF-1001, TF-1002 ...
export const nextTaskId = (tasks) => {
  const max = tasks.reduce((highest, task) => Math.max(highest, idNumber(task)), 1000);
  return `TF-${max + 1}`;
};

// Cleans whatever came out of LocalStorage so bad data can never crash the app.
// Migrates legacy status names and missing projectIds safely.
// Returns null when the stored value is not an array at all.
export const sanitizeTasks = (value, fallbackProjectId = 'PRJ-101', validProjectIds = null) => {
  if (!Array.isArray(value)) return null;

  const clean = [];
  value.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    if (typeof item.title !== 'string' || !item.title.trim()) return;

    const status = normalizeStatus(item.status);
    const rawProjectId = typeof item.projectId === 'string' ? item.projectId.trim() : '';
    const projectId =
      rawProjectId && (!validProjectIds || validProjectIds.includes(rawProjectId))
        ? rawProjectId
        : fallbackProjectId;

    const task = {
      id: item.id ? String(item.id) : '',
      projectId,
      title: item.title.trim().slice(0, 80),
      description: typeof item.description === 'string' ? item.description.slice(0, 500) : '',
      category: CATEGORIES.includes(item.category) ? item.category : 'Other',
      priority: PRIORITIES.includes(item.priority) ? item.priority : 'Medium',
      status,
      subtasks: sanitizeSubtasks(item.subtasks),
      archived: Boolean(item.archived),
      startDate: parseISODate(item.startDate) ? item.startDate : todayISO(),
      dueDate: parseISODate(item.dueDate) ? item.dueDate : todayISO(),
      createdDate: parseISODate(item.createdDate) ? item.createdDate : todayISO(),
      completedDate:
        status === DONE_STATUS
          ? parseISODate(item.completedDate)
            ? item.completedDate
            : todayISO()
          : null,
    };

    // Make sure every task has a unique id.
    if (!task.id || clean.some((existing) => existing.id === task.id)) {
      task.id = nextTaskId(clean);
    }
    clean.push(task);
  });
  return clean;
};

/* ------------------------------------------------------------------ */
/* Filtering, sorting and dashboard statistics                         */
/* ------------------------------------------------------------------ */

export const filterAndSortTasks = (
  tasks,
  { search = '', status = 'All', priority = 'All', category = 'All', sort = 'due-asc' }
) => {
  const query = search.trim().toLowerCase();

  const result = tasks.filter(
    (task) =>
      (!query ||
        task.title.toLowerCase().includes(query) ||
        (task.description || '').toLowerCase().includes(query) ||
        (task.category || '').toLowerCase().includes(query) ||
        (task.id || '').toLowerCase().includes(query)) &&
      (status === 'All' || task.status === status) &&
      (priority === 'All' || task.priority === priority) &&
      (category === 'All' || task.category === category)
  );

  const sorters = {
    'due-asc': (a, b) => a.dueDate.localeCompare(b.dueDate),
    'due-desc': (a, b) => b.dueDate.localeCompare(a.dueDate),
    newest: (a, b) => b.createdDate.localeCompare(a.createdDate) || idNumber(b) - idNumber(a),
  };
  return result.sort(sorters[sort] || sorters['due-asc']);
};

export const getStats = (tasks) => {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === DONE_STATUS).length;
  const review = tasks.filter((t) => t.status === 'Review').length;
  const inProgress = tasks.filter((t) => t.status === 'Progress (Doing)').length;
  const todo = tasks.filter((t) => t.status === 'To Do').length;
  return {
    total,
    completed,
    review,
    inProgress,
    todo,
    pending: total - completed,
    open: total - completed,
    completion: total ? Math.round((completed / total) * 100) : 0,
    overdue: tasks.filter(isOverdue).length,
    dueToday: tasks.filter((t) => t.status !== DONE_STATUS && daysUntil(t.dueDate) === 0).length,
  };
};

// Tasks created and completed on each of the last 7 days.
export const getWeeklyActivity = (tasks) => {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  return {
    labels: days.map((d, i) => (i === 6 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' }))),
    created: days.map((d) => tasks.filter((t) => t.createdDate === toISODate(d)).length),
    completed: days.map((d) => tasks.filter((t) => t.completedDate === toISODate(d)).length),
  };
};

export const getRecentTasks = (tasks, limit = 5) =>
  [...tasks]
    .sort((a, b) => b.createdDate.localeCompare(a.createdDate) || idNumber(b) - idNumber(a))
    .slice(0, limit);

// Open tasks ordered by due date (overdue ones come first).
export const getUpcomingTasks = (tasks, limit = 5) =>
  tasks
    .filter((t) => t.status !== DONE_STATUS)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit);

/* ------------------------------------------------------------------ */
/* Sample data shown the first time the app is opened                  */
/* ------------------------------------------------------------------ */

export const getSampleTasks = () => {
  const today = new Date();
  const day = (offset) => (offset === null ? null : toISODate(addDays(today, offset)));

  const makeSubs = (prefix, items) =>
    items.map(([title, completed], i) => ({ id: `${prefix}-ST-${i + 1}`, title, completed }));

  // [projectId, title, description, category, priority, status, start, due, created, completed, subtasks]
  const rows = [
    [
      'PRJ-101',
      'Ship onboarding flow v2',
      'Final QA on the three-step signup, fix the Safari date-picker bug, then release behind the feature flag.',
      'Work',
      'High',
      'Progress (Doing)',
      -4, 1, -6, null,
      [['Run QA checklist on signup steps', true], ['Fix Safari date-picker bug', true], ['Enable feature flag in prod', false]],
    ],
    [
      'PRJ-101',
      'Review Priya’s pull request #482',
      'Focus on the caching changes and the new loading states.',
      'Work',
      'Medium',
      'Review',
      0, 0, -1, null,
      [['Audit cache invalidation logic', true], ['Test empty and error states', false]],
    ],
    [
      'PRJ-101',
      'Write API docs for the billing endpoints',
      'Add request and response examples plus error codes to the shared wiki.',
      'Work',
      'Medium',
      'To Do',
      0, 4, -2, null,
      [],
    ],
    [
      'PRJ-101',
      'Prepare Thursday’s sprint demo',
      'Three slides and a two-minute recorded walkthrough of the new dashboard.',
      'Work',
      'High',
      'Progress (Doing)',
      -1, 3, -3, null,
      [['Draft 3 summary slides', true], ['Record 2-minute walkthrough', false], ['Share deck with team', false]],
    ],
    [
      'PRJ-101',
      'Fix flaky login test in CI',
      'Fails about one run in ten, probably a race between the redirect and the toast.',
      'Work',
      'High',
      'Done',
      -5, -1, -6, -1,
      [],
    ],
    [
      'PRJ-101',
      'Write up quarterly 1:1 notes',
      'Summarise goals, feedback and the two follow-ups agreed with my manager.',
      'Work',
      'Low',
      'Done',
      -4, -2, -5, -2,
      [],
    ],
    [
      'PRJ-101',
      'Update portfolio case study',
      'Add screenshots and a short section on what I would change next time.',
      'Work',
      'Medium',
      'Review',
      -2, 4, -3, null,
      [['Add light/dark screenshots', true], ['Proofread metrics section', false]],
    ],
    [
      'PRJ-102',
      'Renew car insurance',
      'Compare three quotes before the current policy lapses.',
      'Finance',
      'High',
      'To Do',
      -2, -1, -5, null,
      [],
    ],
    [
      'PRJ-102',
      'File reimbursement for conference travel',
      'Attach the train ticket and hotel invoice in the expenses portal.',
      'Finance',
      'Medium',
      'To Do',
      0, 6, 0, null,
      [],
    ],
    [
      'PRJ-102',
      'Finish TypeScript generics chapter',
      'Work through the exercises on conditional and mapped types.',
      'Study',
      'Medium',
      'Progress (Doing)',
      -3, 5, -4, null,
      [],
    ],
    [
      'PRJ-102',
      'Revise system design notes',
      'Rate limiting, caching layers and queues. Summarise on two pages.',
      'Study',
      'Medium',
      'Done',
      -6, -3, -6, -3,
      [],
    ],
    [
      'PRJ-102',
      'Mock interview with Rahul',
      'Prepare two behavioural stories and one frontend question set.',
      'Study',
      'High',
      'Review',
      0, 2, -1, null,
      [],
    ],
    [
      'PRJ-102',
      'Book dentist check-up',
      'Call the clinic before noon, mornings are easiest.',
      'Health',
      'Low',
      'To Do',
      -1, 3, -2, null,
      [],
    ],
    [
      'PRJ-102',
      'Evening run, 5 km',
      'Easy pace, aim to finish before sunset.',
      'Health',
      'Low',
      'Done',
      0, 0, -1, 0,
      [],
    ],
    [
      'PRJ-102',
      'Meal prep for the week',
      'Cook rice, dal and roasted vegetables for four days.',
      'Personal',
      'Low',
      'Done',
      -1, -1, -2, -1,
      [],
    ],
    [
      'PRJ-102',
      'Plan the New Year trip',
      'Shortlist two destinations, compare train timings and set a budget.',
      'Personal',
      'Medium',
      'To Do',
      1, 9, -1, null,
      [['Shortlist two destinations', false], ['Compare train timings', false], ['Set trip budget', false]],
    ],
    [
      'PRJ-102',
      'Clear out the downloads folder',
      'Delete old installers and back up the project files.',
      'Personal',
      'Low',
      'To Do',
      0, 7, 0, null,
      [],
    ],
  ];

  return rows.map(
    ([projectId, title, description, category, priority, status, start, due, created, completed, subtasks], index) => {
      const id = `TF-${1001 + index}`;
      return {
        id,
        projectId,
        title,
        description,
        category,
        priority,
        status,
        subtasks: makeSubs(id, subtasks),
        archived: false,
        startDate: day(start),
        dueDate: day(due),
        createdDate: day(created),
        completedDate: day(completed),
      };
    }
  );
};
