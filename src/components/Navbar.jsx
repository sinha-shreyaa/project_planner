// Purpose: Top bar: search (press "/"), deadline notifications bell and profile link.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiAlertCircle, FiBell, FiClock, FiMoon, FiSearch, FiSun, FiX } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import useTaskModals from '../hooks/useTaskModals';
import { DONE_STATUS, daysUntil, getDueLabel, getInitials } from '../utils/taskHelpers';

export default function Navbar() {
  const { tasks, theme, toggleTheme, search, setSearch, profile, notificationPrefs } = useTasks();
  const { openView, modals } = useTaskModals();
  const navigate = useNavigate();
  const location = useLocation();
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);
  const searchRef = useRef(null);

  // Press "/" anywhere to jump to search.
  useEffect(() => {
    const handleKey = (event) => {
      const el = document.activeElement;
      const typing = el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        if (searchRef.current) searchRef.current.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  // Close the notification menu on outside click or Escape.
  useEffect(() => {
    if (!bellOpen) return undefined;
    const handleClick = (event) => {
      if (bellRef.current && !bellRef.current.contains(event.target)) setBellOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setBellOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [bellOpen]);

  // Overdue and due-soon active (non-archived) tasks, respecting the preferences from Settings.
  const alerts = useMemo(
    () =>
      tasks
        .filter((task) => !task.archived && task.status !== DONE_STATUS)
        .map((task) => ({ task, days: daysUntil(task.dueDate) }))
        .filter(({ days }) => (days < 0 && notificationPrefs.overdue) || (days >= 0 && days <= 2 && notificationPrefs.dueSoon))
        .sort((a, b) => a.days - b.days),
    [tasks, notificationPrefs]
  );

  const handleSearch = (event) => {
    setSearch(event.target.value);
    if (location.pathname !== '/tasks') navigate('/tasks');
  };

  const openAlert = (task) => {
    setBellOpen(false);
    openView(task);
  };

  const alertsOff = !notificationPrefs.overdue && !notificationPrefs.dueSoon;

  return (
    <>
    <header className="topbar">
      <Link to="/" className="topbar-brand" aria-label="TaskFlow home">
        <img src="./favicon.svg" alt="" width="30" height="30" />
        <span>TaskFlow</span>
      </Link>

      <div className="search-box">
        <FiSearch aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          value={search}
          onChange={handleSearch}
          placeholder="Search tasks..."
          aria-label="Search tasks..."
        />
        {search ? (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setSearch('')}>
            <FiX />
          </button>
        ) : (
          <kbd className="search-kbd" aria-hidden="true">/</kbd>
        )}
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-btn theme-mobile"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <FiSun /> : <FiMoon />}
        </button>

        <div className="bell-wrap" ref={bellRef}>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Notifications, ${alerts.length} ${alerts.length === 1 ? 'alert' : 'alerts'}`}
            aria-expanded={bellOpen}
            onClick={() => setBellOpen((open) => !open)}
          >
            <FiBell />
            {alerts.length > 0 && <span className="bell-count">{alerts.length > 9 ? '9+' : alerts.length}</span>}
          </button>

          {bellOpen && (
            <div className="bell-menu panel panel-float">
              <div className="bell-menu-title">Notifications</div>
              {alertsOff && <p className="bell-empty">Deadline alerts are turned off in Settings.</p>}
              {!alertsOff && alerts.length === 0 && <p className="bell-empty">You’re all caught up. Nothing is due soon.</p>}
              <ul className="bell-list">
                {alerts.slice(0, 6).map(({ task, days }) => (
                  <li key={task.id}>
                    <button type="button" onClick={() => openAlert(task)}>
                      <span className={`bell-icon ${days < 0 ? 'is-overdue' : 'is-soon'}`}>
                        {days < 0 ? <FiAlertCircle /> : <FiClock />}
                      </span>
                      <span className="bell-text">
                        <strong>{task.title}</strong>
                        <small>{getDueLabel(task)}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <Link to="/settings" className="bell-footer" onClick={() => setBellOpen(false)}>
                Notification settings
              </Link>
            </div>
          )}
        </div>

        <Link to="/settings" className="profile-chip" aria-label="Open profile settings">
          <span className="avatar">{getInitials(profile.name)}</span>
          <span className="profile-text">
            <strong>{profile.name}</strong>
            <small>{profile.role}</small>
          </span>
        </Link>
      </div>
    </header>
    {modals}
    </>
  );
}
