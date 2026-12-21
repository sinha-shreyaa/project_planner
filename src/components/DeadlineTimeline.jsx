// Purpose: Agenda-style list of upcoming tasks grouped by due date.
import { daysUntil, formatDate } from '../utils/taskHelpers';

// Agenda-style list: upcoming tasks grouped under their due date.
export default function DeadlineTimeline({ tasks, onSelect }) {
  const groups = [];
  tasks.forEach((task) => {
    const last = groups[groups.length - 1];
    if (last && last.date === task.dueDate) last.items.push(task);
    else groups.push({ date: task.dueDate, items: [task] });
  });

  const relative = (date) => {
    const days = daysUntil(date);
    return days === 1 ? 'Tomorrow' : `In ${days} days`;
  };

  return (
    <ol className="timeline">
      {groups.map((group) => (
        <li key={group.date} className="timeline-day">
          <div className="timeline-date">
            <strong>{formatDate(group.date, { day: 'numeric' })}</strong>
            <span>{formatDate(group.date, { month: 'short', weekday: 'short' })}</span>
            <small>{relative(group.date)}</small>
          </div>
          <ul className="timeline-items">
            {group.items.map((task) => (
              <li key={task.id}>
                <button type="button" onClick={() => onSelect(task)}>
                  <i className={`dot dot-${task.priority.toLowerCase()}`} aria-hidden="true" />
                  <span className="timeline-title">{task.title}</span>
                  <small>{task.category}</small>
                </button>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
