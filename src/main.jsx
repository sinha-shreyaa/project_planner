// Purpose: Entry point. Mounts React and wraps the app in the Router and the TaskProvider.
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';
import App from './App.jsx';
import { TaskProvider } from './context/TaskContext.jsx';

// HashRouter keeps routes working on static hosts (GitHub Pages, Netlify, etc.)
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <TaskProvider>
        <App />
      </TaskProvider>
    </HashRouter>
  </React.StrictMode>
);
