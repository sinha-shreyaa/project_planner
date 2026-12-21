// Purpose: Navigation: icon rail on desktop (with ProjectSwitcher), bottom tab bar on phones, plus theme toggle.
import { NavLink } from 'react-router-dom';
import { FiArchive, FiCalendar, FiCheckSquare, FiColumns, FiGrid, FiMoon, FiSettings, FiSun } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import ProjectSwitcher from './ProjectSwitcher';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/tasks', label: 'My Tasks', icon: FiCheckSquare },
  { to: '/kanban', label: 'Kanban Board', shortLabel: 'Board', icon: FiColumns },
  { to: '/calendar', label: 'Calendar', icon: FiCalendar },
  { to: '/archive', label: 'Archive', icon: FiArchive },
  { to: '/settings', label: 'Settings', icon: FiSettings },
];

// A narrow icon rail on desktop. On phones the same markup becomes a bottom tab bar.
export default function Sidebar() {
  const { theme, toggleTheme } = useTasks();

  return (
    <nav className="rail" aria-label="Main navigation">
      <NavLink to="/" className="rail-brand" aria-label="TaskFlow home">
        <img src="./favicon.svg" alt="" width="40" height="40" />
      </NavLink>

      <ProjectSwitcher variant="sidebar" />

      <div className="rail-nav">
        {LINKS.map(({ to, label, shortLabel, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `rail-link ${isActive ? 'active' : ''}`}>
            <Icon aria-hidden="true" />
            <span className="rail-label-full">{label}</span>
            <span className="rail-label-short">{shortLabel || label}</span>
          </NavLink>
        ))}
      </div>

      <div className="rail-foot">
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <FiSun /> : <FiMoon />}
        </button>
      </div>
    </nav>
  );
}
