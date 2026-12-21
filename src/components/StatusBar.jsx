// Purpose: One segmented bar showing the To Do / Progress (Doing) / Review / Done split.
export default function StatusBar({ todo, inProgress, review = 0, completed }) {
  const total = todo + inProgress + review + completed;
  const items = [
    { label: 'To Do', count: todo, className: 'seg-todo' },
    { label: 'Progress (Doing)', count: inProgress, className: 'seg-progress' },
    { label: 'Review', count: review, className: 'seg-review' },
    { label: 'Done', count: completed, className: 'seg-done' },
  ];

  return (
    <div>
      <div
        className="statusbar"
        role="img"
        aria-label={`${todo} to do, ${inProgress} in progress, ${review} in review, ${completed} done`}
      >
        {total === 0 ? (
          <span className="seg-empty" />
        ) : (
          items
            .filter((item) => item.count > 0)
            .map((item) => (
              <span
                key={item.label}
                className={item.className}
                style={{ flex: `${item.count} 1 0` }}
                title={`${item.label}: ${item.count}`}
              />
            ))
        )}
      </div>
      <ul className="statusbar-legend">
        {items.map((item) => (
          <li key={item.label}>
            <i className={item.className} /> {item.label} <strong>{item.count}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
