// Purpose: Single source of truth: projects, tasks, subtasks, archive, theme, profile, preferences, search and toasts.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import {
  DONE_STATUS,
  PROJECT_COLORS,
  getDefaultProjects,
  getSampleTasks,
  nextProjectId,
  nextTaskId,
  sanitizeProjects,
  sanitizeSubtasks,
  sanitizeTasks,
  todayISO,
} from '../utils/taskHelpers';

const TaskContext = createContext(null);

const DEFAULT_PROFILE = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  role: 'Frontend Developer',
};

const DEFAULT_NOTIFICATIONS = {
  dueSoon: true,
  overdue: true,
};

// Merges stored settings with defaults so missing keys never break the UI and stale keys are dropped.
const mergeWithDefaults = (defaults) => (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const merged = { ...defaults };
  Object.keys(defaults).forEach((key) => {
    if (key in value && value[key] !== undefined) merged[key] = value[key];
  });
  return merged;
};

const validateTheme = (value) => (value === 'light' || value === 'dark' ? value : null);
const validateId = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);

const getInitialTheme = () =>
  window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export function TaskProvider({ children }) {
  const [projects, setProjects] = useLocalStorage('taskflow-projects', getDefaultProjects, sanitizeProjects);
  const [activeProjectId, setActiveProjectId] = useLocalStorage(
    'taskflow-active-project',
    () => getDefaultProjects()[0].id,
    validateId
  );
  const [tasks, setTasks] = useLocalStorage('taskflow-tasks', getSampleTasks, sanitizeTasks);
  const [theme, setTheme] = useLocalStorage('taskflow-theme', getInitialTheme, validateTheme);
  const [profile, setProfile] = useLocalStorage('taskflow-profile', DEFAULT_PROFILE, mergeWithDefaults(DEFAULT_PROFILE));
  const [notificationPrefs, setNotificationPrefs] = useLocalStorage(
    'taskflow-notifications',
    DEFAULT_NOTIFICATIONS,
    mergeWithDefaults(DEFAULT_NOTIFICATIONS)
  );
  const [projectScope, setProjectScope] = useState('all'); // 'all' | 'active'
  const [search, setSearch] = useState('');
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef(new Map());

  const resolvedActiveProjectId = projects.some((p) => p.id === activeProjectId)
    ? activeProjectId
    : projects[0].id;

  const activeProject = useMemo(
    () => projects.find((p) => p.id === resolvedActiveProjectId) || projects[0],
    [projects, resolvedActiveProjectId]
  );

  // Keep activeProjectId valid if projects change.
  useEffect(() => {
    if (activeProjectId !== resolvedActiveProjectId) {
      setActiveProjectId(resolvedActiveProjectId);
    }
  }, [activeProjectId, resolvedActiveProjectId, setActiveProjectId]);

  // Migrate any legacy or orphaned tasks into the first available project.
  useEffect(() => {
    const validIds = new Set(projects.map((p) => p.id));
    const fallbackId = projects[0].id;
    const needsMigration = tasks.some((t) => !t.projectId || !validIds.has(t.projectId));
    if (needsMigration) {
      setTasks((current) =>
        current.map((t) => (!t.projectId || !validIds.has(t.projectId) ? { ...t, projectId: fallbackId } : t))
      );
    }
  }, [projects, tasks, setTasks]);

  // Apply the theme synchronously before child effects/paint read CSS tokens.
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
  }, [theme]);

  // Clear all pending toast timers on unmount.
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  /* ---------- Toasts ---------- */
  const dismissToast = useCallback((id) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId) {
      clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', options = {}) => {
      const id = `${Date.now()}-${Math.random()}`;
      const nextToast = { id, message, type, action: options.action || null };
      setToasts((current) => {
        if (current.length >= 3) {
          current.slice(0, current.length - 2).forEach((evicted) => {
            const timerId = toastTimersRef.current.get(evicted.id);
            if (timerId) {
              clearTimeout(timerId);
              toastTimersRef.current.delete(evicted.id);
            }
          });
        }
        return [...current.slice(-2), nextToast];
      });
      const timerId = setTimeout(() => dismissToast(id), 3500);
      toastTimersRef.current.set(id, timerId);
    },
    [dismissToast]
  );

  /* ---------- Projects ---------- */
  const addProject = useCallback(
    ({ name, color }) => {
      const trimmed = String(name || '').trim().slice(0, 40);
      if (!trimmed) return null;
      const safeColor = PROJECT_COLORS.includes(color) ? color : PROJECT_COLORS[0];
      let createdId = null;
      setProjects((current) => {
        createdId = nextProjectId(current);
        return [...current, { id: createdId, name: trimmed, color: safeColor, createdAt: todayISO() }];
      });
      if (createdId) setActiveProjectId(createdId);
      showToast(`Project “${trimmed}” created`);
      return createdId;
    },
    [setProjects, setActiveProjectId, showToast]
  );

  const renameProject = useCallback(
    (id, { name, color }) => {
      const trimmed = String(name || '').trim().slice(0, 40);
      if (!trimmed) return;
      setProjects((current) =>
        current.map((project) =>
          project.id === id
            ? {
                ...project,
                name: trimmed,
                color: PROJECT_COLORS.includes(color) ? color : project.color,
              }
            : project
        )
      );
      showToast('Project updated');
    },
    [setProjects, showToast]
  );

  const deleteProject = useCallback(
    (id) => {
      if (projects.length <= 1) {
        showToast('At least one project is required', 'danger');
        return false;
      }
      const fallback = projects.find((p) => p.id !== id);
      if (!fallback) return false;
      setTasks((current) =>
        current.map((task) => (task.projectId === id ? { ...task, projectId: fallback.id } : task))
      );
      setProjects((current) => current.filter((p) => p.id !== id));
      if (resolvedActiveProjectId === id) setActiveProjectId(fallback.id);
      showToast(`Project deleted. Tasks moved to “${fallback.name}”.`, 'info');
      return true;
    },
    [projects, resolvedActiveProjectId, setProjects, setTasks, setActiveProjectId, showToast]
  );

  /* ---------- Tasks ---------- */
  const addTask = useCallback(
    (data) => {
      setTasks((current) => [
        {
          ...data,
          id: nextTaskId(current),
          projectId: data.projectId || resolvedActiveProjectId,
          status: 'To Do',
          subtasks: sanitizeSubtasks(data.subtasks || []),
          archived: false,
          createdDate: todayISO(),
          completedDate: null,
        },
        ...current,
      ]);
      showToast('Task added to To Do');
    },
    [setTasks, resolvedActiveProjectId, showToast]
  );

  // Changes fields on a task and keeps completedDate in sync with the Done status.
  const patchTask = useCallback(
    (id, changes) => {
      setTasks((current) =>
        current.map((task) => {
          if (task.id !== id) return task;
          const next = { ...task, ...changes };
          if (changes.subtasks !== undefined) {
            next.subtasks = sanitizeSubtasks(changes.subtasks);
          }
          if (next.status === DONE_STATUS) {
            next.completedDate = task.status === DONE_STATUS ? task.completedDate : todayISO();
          } else {
            next.completedDate = null;
          }
          return next;
        })
      );
    },
    [setTasks]
  );

  const updateTask = useCallback(
    (id, changes) => {
      patchTask(id, changes);
      showToast('Task updated');
    },
    [patchTask, showToast]
  );

  const changeStatus = useCallback(
    (id, status, options = {}) => {
      patchTask(id, { status });
      if (status === DONE_STATUS && options.undoFrom && options.undoFrom !== DONE_STATUS) {
        showToast('Task completed', 'success', {
          action: {
            label: 'Undo',
            onClick: () => patchTask(id, { status: options.undoFrom }),
          },
        });
      } else {
        showToast(status === DONE_STATUS ? 'Task moved to Done' : `Moved to ${status}`);
      }
    },
    [patchTask, showToast]
  );

  const toggleSubtask = useCallback(
    (taskId, subtaskId) => {
      setTasks((current) =>
        current.map((task) => {
          if (task.id !== taskId) return task;
          const subtasks = (task.subtasks || []).map((sub) =>
            sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
          );
          return { ...task, subtasks };
        })
      );
    },
    [setTasks]
  );

  const archiveTask = useCallback(
    (id) => {
      patchTask(id, { archived: true });
      showToast('Task archived', 'info', {
        action: {
          label: 'Undo',
          onClick: () => patchTask(id, { archived: false }),
        },
      });
    },
    [patchTask, showToast]
  );

  const restoreTask = useCallback(
    (id) => {
      patchTask(id, { archived: false });
      showToast('Task restored');
    },
    [patchTask, showToast]
  );

  const deleteTask = useCallback(
    (id) => {
      setTasks((current) => current.filter((task) => task.id !== id));
      showToast('Task deleted', 'danger');
    },
    [setTasks, showToast]
  );

  const clearAllTasks = useCallback(() => {
    setTasks([]);
    showToast('All tasks cleared', 'danger');
  }, [setTasks, showToast]);

  const loadSampleTasks = useCallback(() => {
    const defaults = getDefaultProjects();
    setProjects(defaults);
    setActiveProjectId(defaults[0].id);
    setTasks(getSampleTasks());
    showToast('Sample projects and tasks loaded', 'info');
  }, [setProjects, setActiveProjectId, setTasks, showToast]);

  const importBackup = useCallback(
    ({ projects: nextProjects, tasks: nextTasks, activeProjectId: nextActiveId }) => {
      setProjects(nextProjects);
      setActiveProjectId(nextActiveId);
      setTasks(nextTasks);
      showToast(`Restored ${nextProjects.length} ${nextProjects.length === 1 ? 'project' : 'projects'} and ${nextTasks.length} ${nextTasks.length === 1 ? 'task' : 'tasks'}`);
    },
    [setProjects, setActiveProjectId, setTasks, showToast]
  );

  /* ---------- Settings ---------- */
  const toggleTheme = useCallback(() => setTheme((current) => (current === 'dark' ? 'light' : 'dark')), [setTheme]);

  const value = useMemo(
    () => ({
      projects,
      activeProjectId: resolvedActiveProjectId,
      activeProject,
      setActiveProjectId,
      projectScope,
      setProjectScope,
      addProject,
      renameProject,
      deleteProject,
      tasks,
      addTask,
      updateTask,
      changeStatus,
      toggleSubtask,
      archiveTask,
      restoreTask,
      deleteTask,
      clearAllTasks,
      loadSampleTasks,
      importBackup,
      theme,
      setTheme,
      toggleTheme,
      profile,
      setProfile,
      notificationPrefs,
      setNotificationPrefs,
      search,
      setSearch,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      projects, resolvedActiveProjectId, activeProject, setActiveProjectId, projectScope,
      addProject, renameProject, deleteProject,
      tasks, addTask, updateTask, changeStatus, toggleSubtask, archiveTask, restoreTask,
      deleteTask, clearAllTasks, loadSampleTasks, importBackup,
      theme, setTheme, toggleTheme, profile, setProfile, notificationPrefs, setNotificationPrefs,
      search, toasts, showToast, dismissToast,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// Custom hook so components can write `const { tasks } = useTasks();`
export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used inside <TaskProvider>');
  return context;
}
