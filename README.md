# Project Tracker

A full-featured project management tool with Kanban board, list view, tasks overview, credentials storage, and team collaboration.

## Features

- **Board View** — Drag-and-drop Kanban board with 4 status columns
- **List View** — Sortable table with all project details
- **Tasks View** — Dashboard with donut chart, per-project progress bars, and a flat subtask list with inline toggling
- **Credentials** — Store platform usernames & passwords per project with show/hide toggle
- **Team Members** — Assign team members with colored avatars
- **Tags** — Auto-color-coded tags
- **Project Colors** — Unique color per project (no duplicates)
- **Search & Filter** — Filter by priority, assignee, or search text
- **Persistent Storage** — SQLite backend via Express API

## Deploy to Railway

### Option 1: From GitHub

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) and create a new project
3. Select "Deploy from GitHub repo"
4. Pick this repository
5. Railway will auto-detect the Dockerfile and deploy

### Option 2: Railway CLI

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Option 3: One-click

Use the Railway button or link your repo at `railway.app/new`.

## Environment Variables (Optional)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port (Railway sets this automatically) |
| `DATABASE_PATH` | `./data/projects.db` | Path to SQLite database file |

## Local Development

```bash
npm install
node server.js
# Open http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/projects` | Get all projects |
| `PUT` | `/api/projects/:id` | Create or update a project |
| `PUT` | `/api/projects` | Bulk save all projects |
| `DELETE` | `/api/projects/:id` | Delete a project |
| `POST` | `/api/seed` | Seed default data (only if DB is empty) |

## Tech Stack

- **Frontend**: Vanilla HTML/CSS/JS (no framework, no build step)
- **Backend**: Node.js + Express
- **Database**: SQLite via better-sqlite3
- **Deployment**: Docker on Railway
"# management-backend" 
"# management-backend" 
