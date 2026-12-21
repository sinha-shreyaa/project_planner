// Purpose: One big figure (number + label) in the dashboard statistics line.
export default function StatCard({ value, label, hint, lead = false, danger = false }) {
  return (
    <div className={`figure ${lead ? 'is-lead' : ''} ${danger ? 'is-danger' : ''}`}>
      <span className="figure-value">{value}</span>
      <span className="figure-label">{label}</span>
      {hint && <span className="figure-hint">{hint}</span>}
    </div>
  );
}
