const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Database setup
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'projects.db');
const dir = path.dirname(dbPath);
require('fs').mkdirSync(dir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at INTEGER DEFAULT (strftime('%s','now'))
  );
`);

// ─── API Routes ─────────────────────────────────────────

// GET all projects
app.get('/api/projects', (req, res) => {
  try {
    const rows = db.prepare('SELECT id, data FROM projects ORDER BY updated_at DESC').all();
    const projects = rows.map(r => JSON.parse(r.data));
    res.json(projects);
  } catch (err) {
    console.error('GET /api/projects error:', err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// PUT (upsert) a single project
app.put('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const project = req.body;
    const data = JSON.stringify(project);
    db.prepare(`
      INSERT INTO projects (id, data, updated_at) VALUES (?, ?, strftime('%s','now'))
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = strftime('%s','now')
    `).run(id, data);
    res.json({ ok: true });
  } catch (err) {
    console.error('PUT /api/projects error:', err);
    res.status(500).json({ error: 'Failed to save project' });
  }
});

// PUT bulk save all projects (used for reorder / drag-drop)
app.put('/api/projects', (req, res) => {
  try {
    const projects = req.body;
    const upsert = db.prepare(`
      INSERT INTO projects (id, data, updated_at) VALUES (?, ?, strftime('%s','now'))
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = strftime('%s','now')
    `);
    const saveAll = db.transaction((items) => {
      for (const p of items) {
        upsert.run(p.id, JSON.stringify(p));
      }
    });
    saveAll(projects);
    res.json({ ok: true });
  } catch (err) {
    console.error('PUT /api/projects bulk error:', err);
    res.status(500).json({ error: 'Failed to save projects' });
  }
});

// DELETE a project
app.delete('/api/projects/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/projects error:', err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Seed default data if empty
app.post('/api/seed', (req, res) => {
  try {
    const count = db.prepare('SELECT COUNT(*) as c FROM projects').get().c;
    if (count === 0) {
      const projects = req.body;
      const upsert = db.prepare(`
        INSERT INTO projects (id, data, updated_at) VALUES (?, ?, strftime('%s','now'))
        ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = strftime('%s','now')
      `);
      const seedAll = db.transaction((items) => {
        for (const p of items) {
          upsert.run(p.id, JSON.stringify(p));
        }
      });
      seedAll(projects);
      res.json({ seeded: true });
    } else {
      res.json({ seeded: false, count });
    }
  } catch (err) {
    console.error('POST /api/seed error:', err);
    res.status(500).json({ error: 'Failed to seed' });
  }
});

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Project Tracker running on port ${PORT}`);
});
