const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const db = new Database(path.join(__dirname, 'study.db'));

app.use(cors());
app.use(express.json());

// ── DB Setup ──────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    user_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    duration REAL NOT NULL,
    priority TEXT NOT NULL,
    deadline TEXT NOT NULL,
    start_date TEXT,
    completed INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    user_email TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT DEFAULT '',
    updated_at TEXT NOT NULL
  );
`);

// ── Tasks ─────────────────────────────────────────────────
app.get('/api/tasks', (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'email required' });
  const tasks = db.prepare('SELECT * FROM tasks WHERE user_email = ? ORDER BY created_at DESC').all(email);
  res.json(tasks.map(t => ({ ...t, completed: !!t.completed })));
});

app.post('/api/tasks', (req, res) => {
  const t = req.body;
  db.prepare(`INSERT INTO tasks (id,user_email,subject,topic,duration,priority,deadline,start_date,completed,created_at)
    VALUES (?,?,?,?,?,?,?,?,0,?)`
  ).run(t.id, t.user_email, t.subject, t.topic, t.duration, t.priority, t.deadline, t.start_date, t.created_at);
  res.json({ ok: true });
});

app.put('/api/tasks/:id', (req, res) => {
  const t = req.body;
  db.prepare(`UPDATE tasks SET subject=?,topic=?,duration=?,priority=?,deadline=?,start_date=?,completed=? WHERE id=?`)
    .run(t.subject, t.topic, t.duration, t.priority, t.deadline, t.start_date, t.completed ? 1 : 0, req.params.id);
  res.json({ ok: true });
});

app.delete('/api/tasks/:id', (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Notes ─────────────────────────────────────────────────
app.get('/api/notes', (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'email required' });
  const notes = db.prepare('SELECT * FROM notes WHERE user_email = ? ORDER BY updated_at DESC').all(email);
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const n = req.body;
  db.prepare('INSERT INTO notes (id,user_email,title,content,updated_at) VALUES (?,?,?,?,?)')
    .run(n.id, n.user_email, n.title, n.content || '', n.updated_at);
  res.json({ ok: true });
});

app.put('/api/notes/:id', (req, res) => {
  const n = req.body;
  db.prepare('UPDATE notes SET title=?,content=?,updated_at=? WHERE id=?')
    .run(n.title, n.content, n.updated_at, req.params.id);
  res.json({ ok: true });
});

app.delete('/api/notes/:id', (req, res) => {
  db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.listen(4000, () => console.log('Backend running on http://localhost:4000'));
