// Purpose: Month calendar showing tasks on their due dates, with a day panel and upcoming list.
import { useMemo, useState } from 'react';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiPlus } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import TaskRow from '../components/TaskRow';
import EmptyState from '../components/EmptyState';
import ProjectScopeToggle from '../components/ProjectScopeToggle';
import { StatusBadge } from '../components/Badges';
import { DONE_STATUS, addDays, formatDate, getDueLabel, getDueTone, getUpcomingTasks, todayISO, toISODate } from '../utils/taskHelpers';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar() {
  const { tasks, activeProjectId, projectScope } = useTasks();
  const { openAdd, openView, modals } = useTaskModals();
  const today = todayISO();

  const scopedTasks = useMemo(
    () => tasks.filter((t) => !t.archived && (projectScope === 'all' || t.projectId === activeProjectId)),
    [tasks, projectScope, activeProjectId]
  );

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState(today);

  // { "2026-12-05": [task, task], ... }
  const tasksByDate = useMemo(
    () =>
      scopedTasks.reduce((groups, task) => {
        (groups[task.dueDate] ||= []).push(task);
        return groups;
      }, {}),
    [scopedTasks]
  );

  // Always 6 weeks (42 days) so the grid keeps the same height every month.
  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, index) => addDays(start, index));
  }, [cursor]);

  const monthTitle = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const monthTaskCount = cells.filter((date) => date.getMonth() === cursor.getMonth()).reduce(
    (sum, date) => sum + (tasksByDate[toISODate(date)] || []).length,
    0
  );

  const changeMonth = (delta) => setCursor((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));

  const goToToday = () => {
    const now = new Date();
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelected(todayISO());
  };

  const selectDay = (date) => {
    setSelected(toISODate(date));
    if (date.getMonth() !== cursor.getMonth() || date.getFullYear() !== cursor.getFullYear()) {
      setCursor(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  };

  const selectedTasks = tasksByDate[selected] || [];
  const upcoming = useMemo(() => getUpcomingTasks(scopedTasks, 5), [scopedTasks]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-sub">
            {monthTaskCount} {monthTaskCount === 1 ? 'task' : 'tasks'} due in {monthTitle}
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <ProjectScopeToggle />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openAdd({ dueDate: selected, startDate: selected < today ? selected : today })}
          >
            <FiPlus aria-hidden="true" /> New task
          </button>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-xl-8">
          <div className="panel">
            <div className="cal-toolbar">
              <h2 className="cal-title">{monthTitle}</h2>
              <div className="d-flex gap-2">
                <button type="button" className="icon-btn bordered" aria-label="Previous month" onClick={() => changeMonth(-1)}>
                  <FiChevronLeft />
                </button>
                <button type="button" className="btn btn-soft btn-sm" onClick={goToToday}>
                  Today
                </button>
                <button type="button" className="icon-btn bordered" aria-label="Next month" onClick={() => changeMonth(1)}>
                  <FiChevronRight />
                </button>
              </div>
            </div>

            <div className="cal-weekdays" aria-hidden="true">
              {WEEKDAYS.map((day) => (
                <div key={day}>{day}</div>
              ))}
            </div>

            <div className="cal-grid">
              {cells.map((date) => {
                const iso = toISODate(date);
                const dayTasks = tasksByDate[iso] || [];
                const inMonth = date.getMonth() === cursor.getMonth();

                return (
                  <div
                    key={iso}
                    className={`cal-cell ${inMonth ? '' : 'is-outside'} ${iso === selected ? 'is-selected' : ''}`}
                    onClick={() => selectDay(date)}
                  >
                    <button
                      type="button"
                      className={`cal-day ${iso === today ? 'is-today' : ''}`}
                      aria-label={`${formatDate(iso, { weekday: 'long', month: 'long', day: 'numeric' })}, ${dayTasks.length} ${dayTasks.length === 1 ? 'task' : 'tasks'}${iso === today ? ', today' : ''}`}
                      aria-current={iso === today ? 'date' : undefined}
                      onClick={(event) => {
                        event.stopPropagation();
                        selectDay(date);
                      }}
                    >
                      {date.getDate()}
                    </button>

                    {dayTasks.slice(0, 2).map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        title={task.title}
                        className={`cal-chip chip-${task.priority.toLowerCase()} ${task.status === DONE_STATUS ? 'is-done' : ''}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          openView(task);
                        }}
                      >
                        {task.title}
                      </button>
                    ))}
                    {dayTasks.length > 2 && (
                      <button
                        type="button"
                        className="cal-more"
                        onClick={(event) => {
                          event.stopPropagation();
                          selectDay(date);
                        }}
                      >
                        +{dayTasks.length - 2} more
                      </button>
                    )}

                    {dayTasks.length > 0 && (
                      <span className="cal-dots" aria-hidden="true">
                        {dayTasks.slice(0, 3).map((task) => (
                          <i key={task.id} className={`dot dot-${task.priority.toLowerCase()}`} />
                        ))}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="cal-legend">
              <span><i className="dot dot-high" /> High</span>
              <span><i className="dot dot-medium" /> Medium</span>
              <span><i className="dot dot-low" /> Low</span>
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="panel mb-3">
            <div className="block-head">
              <h2>{formatDate(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
            </div>
            {selectedTasks.length === 0 ? (
              <EmptyState compact icon={FiCalendar} title="Nothing due" text="No tasks are due on this day.">
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => openAdd({ dueDate: selected, startDate: selected < today ? selected : today })}
                >
                  Add a task for this day
                </button>
              </EmptyState>
            ) : (
              <div className="list-stack">
                {selectedTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    subtitle={task.category}
                    right={<StatusBadge status={task.status} />}
                    onClick={openView}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <div className="block-head">
              <h2>Upcoming deadlines</h2>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState compact title="No open deadlines" text="Everything is done. Nice work." />
            ) : (
              <div className="list-stack">
                {upcoming.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    subtitle={formatDate(task.dueDate, { weekday: 'short', month: 'short', day: 'numeric' })}
                    right={<span className={`due-chip due-${getDueTone(task)}`}>{getDueLabel(task)}</span>}
                    onClick={openView}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {modals}
    </>
  );
}
