// Purpose: Friendly placeholder when a list or chart has no data.
export default function EmptyState({ icon: Icon, title, text, children, compact = false }) {
  return (
    <div className={`empty-state ${compact ? 'is-compact' : ''}`}>
      {Icon && (
        <span className="empty-icon" aria-hidden="true">
          <Icon />
        </span>
      )}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children && <div className="empty-actions">{children}</div>}
    </div>
  );
}
