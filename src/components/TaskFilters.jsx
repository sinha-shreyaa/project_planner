// Purpose: Status tabs with counts, search and priority / category / sort controls.
import { FiSearch, FiXCircle } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import { CATEGORIES, PRIORITIES, STATUSES } from '../utils/taskHelpers';

// Status tabs (with counts) + search + priority / category / sort selects.
export default function TaskFilters({ filters, counts, onChange, onReset }) {
  const { search, setSearch } = useTasks();
  const hasFilters =
    search || filters.status !== 'All' || filters.priority !== 'All' || filters.category !== 'All' || filters.sort !== 'due-asc';

  return (
    <div className="filters">
      <div className="tabs" role="group" aria-label="Filter by status">
        {['All', ...STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            className={`tab ${filters.status === status ? 'active' : ''}`}
            aria-pressed={filters.status === status}
            onClick={() => onChange('status', status)}
          >
            {status}
            <span className="tab-count">{counts[status]}</span>
          </button>
        ))}
      </div>

      <div className="filter-row">
        <div className="input-icon filter-search">
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            className="form-control"
            placeholder="Search title, description, category, or ID"
            aria-label="Search title, description, category, or ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select className="form-select" aria-label="Filter by priority" value={filters.priority} onChange={(e) => onChange('priority', e.target.value)}>
          <option value="All">All priorities</option>
          {PRIORITIES.map((item) => <option key={item}>{item}</option>)}
        </select>

        <select className="form-select" aria-label="Filter by category" value={filters.category} onChange={(e) => onChange('category', e.target.value)}>
          <option value="All">All categories</option>
          {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
        </select>

        <select className="form-select" aria-label="Sort tasks" value={filters.sort} onChange={(e) => onChange('sort', e.target.value)}>
          <option value="due-asc">Due date, soonest</option>
          <option value="due-desc">Due date, latest</option>
          <option value="newest">Recently added</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            className="btn btn-link btn-sm text-decoration-none"
            onClick={() => {
              setSearch('');
              onReset();
            }}
          >
            <FiXCircle aria-hidden="true" /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
