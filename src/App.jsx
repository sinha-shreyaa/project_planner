// Purpose: App shell: icon rail, top bar, the routed page and toasts.
import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import MyTasks from './pages/MyTasks';
import KanbanBoard from './pages/KanbanBoard';
import Calendar from './pages/Calendar';
import Archive from './pages/Archive';
import Settings from './pages/Settings';

export default function App() {
  const location = useLocation();

  // Jump back to the top whenever the page changes.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="app-main">
        <Navbar />
        <main className="app-content">
          <div className="page" key={location.pathname}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tasks" element={<MyTasks />} />
              <Route path="/kanban" element={<KanbanBoard />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/archive" element={<Archive />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>

      <Toast />
    </div>
  );
}
