// Purpose: Today view: date, 5 KPIs, focus list, deadlines, weekly activity, priority breakdown and recent tasks.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut } from 'react-chartjs-2';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { FiBarChart2, FiCheckCircle, FiInbox, FiPieChart, FiPlus, FiSun } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import StatCard from '../components/StatCard';
import StatusBar from '../components/StatusBar';
import TaskRow from '../components/TaskRow';
import DeadlineTimeline from '../components/DeadlineTimeline';
import EmptyState from '../components/EmptyState';
import ProjectScopeToggle from '../components/ProjectScopeToggle';
import { StatusBadge } from '../components/Badges';
import {
  DONE_STATUS,
  daysUntil,
  formatDate,
  getDueLabel,
  getDueTone,
  getGreeting,
  getRecentTasks,
  getStats,
  getWeeklyActivity,
} from '../utils/taskHelpers';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
ChartJS.defaults.font.family = "'Figtree', system-ui, sans-serif";

const FALLBACK_CHART_COLORS = {
  text: '#6b665c',
  grid: '#e2ddd3',
  progress: '#2b59c3',
  done: '#207558',
  high: '#ad3131',
  mid: '#9a580c',
  low: '#207558',
  panel: '#fffefb',
};

const readChartColors = () => {
  const styles = getComputedStyle(document.documentElement);
  const read = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
  return {
    text: read('--muted', FALLBACK_CHART_COLORS.text),
    grid: read('--line', FALLBACK_CHART_COLORS.grid),
    progress: read('--s-progress', FALLBACK_CHART_COLORS.progress),
    done: read('--s-done', FALLBACK_CHART_COLORS.done),
    high: read('--high', FALLBACK_CHART_COLORS.high),
    mid: read('--mid', FALLBACK_CHART_COLORS.mid),
    low: read('--low', FALLBACK_CHART_COLORS.low),
    panel: read('--panel', FALLBACK_CHART_COLORS.panel),
  };
};

export default function Dashboard() {
  const {
    tasks,
    activeProjectId,
    activeProject,
    projectScope,
    profile,
    theme,
    changeStatus,
    loadSampleTasks,
  } = useTasks();
  const { openAdd, openView, modals } = useTaskModals();

  const scopedTasks = useMemo(
    () => tasks.filter((t) => !t.archived && (projectScope === 'all' || t.projectId === activeProjectId)),
    [tasks, projectScope, activeProjectId]
  );

  // Everything below is recalculated from `scopedTasks`, so it updates live.
  const stats = useMemo(() => getStats(scopedTasks), [scopedTasks]);
  const weekly = useMemo(() => getWeeklyActivity(scopedTasks), [scopedTasks]);
  const recent = useMemo(() => getRecentTasks(scopedTasks), [scopedTasks]);

  const open = useMemo(
    () => scopedTasks.filter((t) => t.status !== DONE_STATUS).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [scopedTasks]
  );
  const focus = useMemo(() => open.filter((t) => daysUntil(t.dueDate) <= 0), [open]);
  const upcoming = useMemo(() => open.filter((t) => daysUntil(t.dueDate) > 0).slice(0, 8), [open]);

  const priorityCounts = useMemo(
    () => ({
      High: open.filter((t) => t.priority === 'High').length,
      Medium: open.filter((t) => t.priority === 'Medium').length,
      Low: open.filter((t) => t.priority === 'Low').length,
    }),
    [open]
  );

  const [chartColors, setChartColors] = useState(readChartColors);

  useEffect(() => {
    setChartColors(readChartColors());
  }, [theme]);

  const barData = useMemo(
    () => ({
      labels: weekly.labels,
      datasets: [
        { label: 'Created', data: weekly.created, backgroundColor: chartColors.progress, borderRadius: 5, maxBarThickness: 16 },
        { label: 'Completed', data: weekly.completed, backgroundColor: chartColors.done, borderRadius: 5, maxBarThickness: 16 },
      ],
    }),
    [weekly, chartColors]
  );

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top', align: 'end', labels: { color: chartColors.text, usePointStyle: true, boxWidth: 8 } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: chartColors.text }, border: { display: false } },
        y: { beginAtZero: true, grid: { color: chartColors.grid }, ticks: { color: chartColors.text, precision: 0 }, border: { display: false } },
      },
    }),
    [chartColors]
  );

  const doughnutData = useMemo(
    () => ({
      labels: ['High', 'Medium', 'Low'],
      datasets: [
        {
          data: [priorityCounts.High, priorityCounts.Medium, priorityCounts.Low],
          backgroundColor: [chartColors.high, chartColors.mid, chartColors.low],
          borderColor: chartColors.panel,
          borderWidth: 3,
        },
      ],
    }),
    [priorityCounts, chartColors]
  );

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: { legend: { position: 'bottom', labels: { color: chartColors.text, usePointStyle: true, boxWidth: 8, padding: 14 } } },
    }),
    [chartColors]
  );

  const now = new Date();
  const weekday = now.toLocaleDateString(undefined, { weekday: 'long' });
  const firstName = profile.name.trim().split(' ')[0] || 'there';
  const scopeLabel = projectScope === 'all' ? 'across all projects' : `in ${activeProject?.name}`;
  const summary =
    stats.total === 0
      ? `No active tasks ${scopeLabel}. Add a task to get started.`
      : [
          `${stats.pending} pending ${stats.pending === 1 ? 'task' : 'tasks'} ${scopeLabel}.`,
          stats.dueToday > 0 ? `${stats.dueToday} due today.` : '',
          stats.overdue > 0 ? `${stats.overdue} overdue.` : '',
        ]
          .filter(Boolean)
          .join(' ');

  return (
    <>
      <header className="today">
        <div>
          <h1>{now.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</h1>
          <p>
            {weekday} &middot; {getGreeting()}, {firstName}. {summary}
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <ProjectScopeToggle />
          <button type="button" className="btn btn-primary" onClick={() => openAdd()}>
            <FiPlus aria-hidden="true" /> New task
          </button>
        </div>
      </header>

      <section className="ledger" aria-label="Task statistics">
        <StatCard lead value={`${stats.completion}%`} label="Progress" hint="of active tasks done" />
        <StatCard value={stats.total} label="Total" />
        <StatCard value={stats.completed} label="Completed" />
        <StatCard value={stats.pending} label="Pending" />
        <StatCard
          value={stats.overdue}
          label="Overdue"
          danger={stats.overdue > 0}
          hint={stats.overdue > 0 ? 'needs attention' : 'on track'}
        />
      </section>
      <StatusBar todo={stats.todo} inProgress={stats.inProgress} review={stats.review} completed={stats.completed} />

      <div className="row g-4 mt-1">
        <section className="col-lg-7 block" aria-labelledby="dash-focus-heading">
          <div className="block-head">
            <h2 id="dash-focus-heading">Today and overdue</h2>
            <span className="text-secondary small tabular-num">{focus.length} {focus.length === 1 ? 'task' : 'tasks'}</span>
          </div>
          {scopedTasks.length === 0 ? (
            <EmptyState compact icon={FiInbox} title="No active tasks" text="Add your first task, or load a realistic sample set.">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => openAdd()}>Add a task</button>
              <button type="button" className="btn btn-soft btn-sm" onClick={loadSampleTasks}>Load sample tasks</button>
            </EmptyState>
          ) : focus.length === 0 ? (
            <EmptyState compact icon={FiSun} title="Nothing due today" text="You’re clear. Upcoming work is listed in Upcoming deadlines." />
          ) : (
            <div className="list-stack">
              {focus.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  subtitle={task.category}
                  right={<span className={`due-chip due-${getDueTone(task)}`}>{getDueLabel(task)}</span>}
                  onClick={openView}
                  onToggle={(item) => changeStatus(item.id, DONE_STATUS, { undoFrom: item.status })}
                />
              ))}
            </div>
          )}
        </section>

        <section className="col-lg-5 block" aria-labelledby="dash-upcoming-heading">
          <div className="block-head">
            <h2 id="dash-upcoming-heading">Upcoming deadlines</h2>
            <Link to="/calendar" className="block-link">Open calendar</Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState compact icon={FiCheckCircle} title="No deadlines ahead" text="Open tasks with future due dates appear here." />
          ) : (
            <DeadlineTimeline tasks={upcoming} onSelect={openView} />
          )}
        </section>
      </div>

      <div className="row g-4 mt-1">
        <section className="col-lg-8" aria-labelledby="dash-activity-heading">
          <div className="panel h-100">
            <div className="block-head">
              <h2 id="dash-activity-heading">Weekly activity</h2>
              <span className="text-secondary small">Last 7 days</span>
            </div>
            {stats.total === 0 ? (
              <EmptyState compact icon={FiBarChart2} title="No activity yet" text="Created and completed tasks will appear here." />
            ) : (
              <div className="chart-box">
                <Bar data={barData} options={barOptions} role="img" aria-label="Bar chart of tasks created and completed per day for the last 7 days" />
              </div>
            )}
          </div>
        </section>
        <section className="col-lg-4" aria-labelledby="dash-priority-heading">
          <div className="panel h-100">
            <div className="block-head">
              <h2 id="dash-priority-heading">Priority breakdown</h2>
              <span className="text-secondary small">Open tasks</span>
            </div>
            {open.length === 0 ? (
              <EmptyState compact icon={FiPieChart} title="All caught up" text="No open tasks left to prioritize." />
            ) : (
              <div className="chart-box chart-box-doughnut">
                <Doughnut data={doughnutData} options={doughnutOptions} role="img" aria-label={`Doughnut chart of open tasks by priority: ${priorityCounts.High} high, ${priorityCounts.Medium} medium, ${priorityCounts.Low} low`} />
                <div className="doughnut-center" aria-hidden="true">
                  <strong>{open.length}</strong>
                  <span>open</span>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="block mt-4" aria-labelledby="dash-recent-heading">
        <div className="block-head">
          <h2 id="dash-recent-heading">Recently added</h2>
          <Link to="/tasks" className="block-link">View all tasks</Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState compact icon={FiInbox} title="Nothing added yet" text="New tasks show up here." />
        ) : (
          <div className="list-stack list-two-col">
            {recent.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                subtitle={`${task.category}, added ${formatDate(task.createdDate, { month: 'short', day: 'numeric' })}`}
                right={<StatusBadge status={task.status} />}
                onClick={openView}
              />
            ))}
          </div>
        )}
      </section>

      {modals}
    </>
  );
}
