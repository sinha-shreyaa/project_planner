# TaskFlow – Smart Task Management

A fast, offline-first, frontend-only task and project planner built with **React 18**, **Vite 5**, **Bootstrap 5**, **React Router 6**, **Chart.js**, and **LocalStorage**.
No backend, no external database, and no paid APIs — everything persists safely in the browser with full JSON backup and restore.

---

## Features

- **Multi-Project Kanban Boards:** Create, rename, and delete projects (with safe task migration to the remaining project and protection against deleting the last project). Switch boards from the desktop sidebar rail or Kanban header; toggle between **All Projects** and the active project on Dashboard, My Tasks, and Calendar.
- **4-Column Kanban Workflow:** Drag-and-drop cards across **`To Do`**, **`Progress (Doing)`**, **`Review`**, and **`Done`** using native HTML5 drag-and-drop, plus a built-in status `<select>` dropdown on every card for keyboard and touch accessibility.
- **Subtasks & Auto-Placement in `To Do`:** Build checklist items directly inside the New/Edit Task drawer. Newly created tasks automatically default to the active project and start in **`To Do`**. Subtask progress badges (`2/4`) appear on board cards and list rows, and subtasks can be toggled interactively inside the task details drawer.
- **Archive & Safe Restore:** Non-destructively archive finished or paused tasks (with an instant **Undo** toast). Dedicated **Archive** page lets you inspect, **Restore** back to the original project/column, or **Delete permanently**. Archived items are excluded from boards, Dashboard metrics, Calendar, and Notification Bell alerts.
- **Dashboard ("Today" View):** Welcome greeting and live date header, **5 KPI cards** (**Progress %**, **Total**, **Completed**, **Pending**, and **Overdue**), 4-segment status bar, tick-to-complete focus list (with **Undo** toast), upcoming deadlines timeline, Chart.js **Weekly Activity** bar chart and **Task Distribution** doughnut chart, and **Recently Added** list.
- **My Tasks (List View):** Search across title, description, category, and ID; filter by status tabs, priority, and category; sort by due date or creation date; and export to CSV (with UTF-8 BOM and spreadsheet formula-injection protection).
- **Month Calendar:** Fixed 6-week (42-day) grid with Today highlight, clicking outside-month cells switches the view to that month, selected-day task panel, and upcoming deadlines.
- **Notification Bell & Shortcuts:** Live overdue / due-soon alert menu that opens task details directly without losing your place. Press **`/`** anywhere to focus search; press **`Escape`** to close drawers/modals (with full `Tab`/`Shift+Tab` focus trapping).
- **Light & Dark Themes:** Instant theme switching driven by CSS custom properties (`data-bs-theme`), synced directly with Chart.js canvas colors.
- **CSV & JSON Backup / Restore:** Export/import full JSON backups containing all projects, active project selection, tasks, subtasks, and archived items (with strict schema validation), alongside CSV export, sample data reset, and Clear all tasks.

---

## Setup & Commands

```bash
npm install      # install dependencies
npm run dev      # start local dev server (http://localhost:5173)
npm run build    # build production bundle into /dist
npm run preview  # preview the production build locally
```

---

## Architecture

```mermaid
flowchart TD
    Main["src/main.jsx<br/>(HashRouter + TaskProvider)"] --> App["src/App.jsx<br/>(App Shell & Routes)"]
    App --> Sidebar["Sidebar.jsx<br/>(Nav Rail / Bottom Bar + ProjectSwitcher)"]
    App --> Navbar["Navbar.jsx<br/>(Search + Bell Alerts + Profile)"]
    App --> Pages["Routed Pages"]
    App --> Toast["Toast.jsx<br/>(Live Region + Undo Actions)"]

    Pages --> Dashboard["Dashboard.jsx<br/>(5 KPIs + Charts + Focus)"]
    Pages --> MyTasks["MyTasks.jsx<br/>(Filters + CSV Export)"]
    Pages --> Kanban["KanbanBoard.jsx<br/>(4-Col Project Board)"]
    Pages --> Calendar["Calendar.jsx<br/>(42-Day Month Grid)"]
    Pages --> Archive["Archive.jsx<br/>(Restore / Delete)"]
    Pages --> Settings["Settings.jsx<br/>(Theme + Profile + JSON Backup)"]

    Context["TaskContext.jsx<br/>(Projects, Tasks, Subtasks, Archive, Theme, Toasts)"] <--> Hook["useLocalStorage.js<br/>(Safe JSON Sync & Validators)"]
    Hook <--> Storage[("Browser LocalStorage<br/>taskflow-projects / -tasks / -theme / ...")]

    Context -.-> Pages
    Context -.-> Sidebar
    Context -.-> Navbar
    Context -.-> Toast
    Helpers["utils/taskHelpers.js<br/>exportCSV.js / exportJSON.js"] -.-> Context
    Helpers -.-> Pages
```

---

## Folder Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages deployment (main & master)
├── index.html                     # Entry HTML & Google Fonts (Bricolage Grotesque, Figtree)
├── package.json                   # Scripts & dependencies
├── vite.config.js                 # Vite config with relative base ('./')
├── public/
│   └── favicon.svg                # Shared app icon & navbar/sidebar logo
└── src/
    ├── main.jsx                   # App entry point (HashRouter, TaskProvider, CSS)
    ├── App.jsx                    # Layout shell & route definitions (6 routes)
    ├── context/
    │   └── TaskContext.jsx        # Single source of truth, migrations & state actions
    ├── hooks/
    │   ├── useLocalStorage.js     # Safe LocalStorage state hook with validation
    │   └── useTaskModals.jsx      # Shared Add / Edit / View / Delete drawer flow
    ├── pages/
    │   ├── Dashboard.jsx          # Today view, 5 KPIs, charts, focus list & deadlines
    │   ├── MyTasks.jsx            # Searchable/filterable task list & CSV export
    │   ├── KanbanBoard.jsx        # Active-project 4-column drag-and-drop board
    │   ├── Calendar.jsx           # 42-day calendar grid with day panel
    │   ├── Archive.jsx            # Archived tasks with Restore & Delete permanently
    │   └── Settings.jsx           # Appearance, profile, alerts, JSON/CSV tools
    ├── components/
    │   ├── Badges.jsx             # Status, priority, category & project badges
    │   ├── ConfirmModal.jsx       # Reusable confirmation dialog
    │   ├── DeadlineTimeline.jsx   # Grouped upcoming deadline list
    │   ├── EmptyState.jsx         # Friendly empty list/chart placeholder
    │   ├── KanbanColumn.jsx       # Drag-and-drop column target
    │   ├── Modal.jsx              # Drawer / dialog with Escape & Tab focus trap
    │   ├── Navbar.jsx             # Search (`/`), notification bell & profile link
    │   ├── ProjectScopeToggle.jsx # All Projects vs active project pill toggle
    │   ├── ProjectSwitcher.jsx    # Create / switch / rename / delete projects
    │   ├── Sidebar.jsx            # Desktop rail / 6-tab mobile bottom bar
    │   ├── StatCard.jsx           # KPI figure block
    │   ├── StatusBar.jsx          # 4-segment workflow progress bar
    │   ├── TaskCard.jsx           # List row or draggable Kanban card + subtasks + archive
    │   ├── TaskDetailsModal.jsx   # Read-only drawer, quick status & interactive subtasks
    │   ├── TaskFilters.jsx        # 5 status tabs, search, priority/category/sort
    │   ├── TaskForm.jsx           # Add/edit form with auto-To Do & subtask builder
    │   ├── TaskRow.jsx            # Compact row with optional tick-to-complete
    │   └── Toast.jsx              # Dismissible toasts with optional Undo action
    ├── styles/
    │   └── global.css             # Design tokens (light/dark), layout & responsive CSS
    └── utils/
        ├── taskHelpers.js         # Constants, legacy migration, stats, validation & samples
        ├── exportCSV.js           # Safe CSV generator (formula-injection guard)
        └── exportJSON.js          # Full JSON backup export & schema-validated import
```

---

## LocalStorage Keys

| Key | Contents |
|---|---|
| `taskflow-projects` | Array of `{ id, name, color, createdAt }` |
| `taskflow-active-project` | Currently selected project ID (string) |
| `taskflow-tasks` | Array of tasks including `projectId`, 4-stage `status`, `subtasks[]`, and `archived` |
| `taskflow-theme` | `'light'` or `'dark'` |
| `taskflow-profile` | `{ name, email, role }` |
| `taskflow-notifications` | `{ dueSoon, overdue }` |

All reads pass through defensive validators/sanitizers so corrupt or legacy data (such as older `'In Progress'` / `'Completed'` status values or tasks missing a `projectId`) migrates cleanly without crashing the app.
