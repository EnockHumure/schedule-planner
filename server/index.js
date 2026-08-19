const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const db = new Database(path.join(__dirname, 'study.db'));
const JWT_SECRET = 'sp_secret_change_in_prod';

app.use(cors());
app.use(express.json());

// ── DB Setup ──────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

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

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    user_email TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

// ── Auth Middleware ───────────────────────────────────────
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ── Auth Routes ───────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) return res.status(409).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 10);
  const id = Date.now().toString();
  db.prepare('INSERT INTO users (id,name,email,password,created_at) VALUES (?,?,?,?,?)')
    .run(id, name, email, hashed, new Date().toISOString());

  const token = jwt.sign({ id, email, name }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id, name, email } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// ── Tasks ─────────────────────────────────────────────────
app.get('/api/tasks', auth, (req, res) => {
  const tasks = db.prepare('SELECT * FROM tasks WHERE user_email = ? ORDER BY created_at DESC').all(req.user.email);
  res.json(tasks.map(t => ({ ...t, completed: !!t.completed })));
});

app.post('/api/tasks', auth, (req, res) => {
  const t = req.body;
  db.prepare(`INSERT INTO tasks (id,user_email,subject,topic,duration,priority,deadline,start_date,completed,created_at)
    VALUES (?,?,?,?,?,?,?,?,0,?)`)
    .run(t.id, req.user.email, t.subject, t.topic, t.duration, t.priority, t.deadline, t.start_date, t.created_at);
  res.json({ ok: true });
});

app.put('/api/tasks/:id', auth, (req, res) => {
  const t = req.body;
  db.prepare(`UPDATE tasks SET subject=?,topic=?,duration=?,priority=?,deadline=?,start_date=?,completed=? WHERE id=? AND user_email=?`)
    .run(t.subject, t.topic, t.duration, t.priority, t.deadline, t.start_date, t.completed ? 1 : 0, req.params.id, req.user.email);
  res.json({ ok: true });
});

app.delete('/api/tasks/:id', auth, (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id = ? AND user_email = ?').run(req.params.id, req.user.email);
  res.json({ ok: true });
});

// ── Notes ─────────────────────────────────────────────────
app.get('/api/notes', auth, (req, res) => {
  const notes = db.prepare('SELECT * FROM notes WHERE user_email = ? ORDER BY updated_at DESC').all(req.user.email);
  res.json(notes);
});

app.post('/api/notes', auth, (req, res) => {
  const n = req.body;
  db.prepare('INSERT INTO notes (id,user_email,title,content,updated_at) VALUES (?,?,?,?,?)')
    .run(n.id, req.user.email, n.title, n.content || '', n.updated_at);
  res.json({ ok: true });
});

app.put('/api/notes/:id', auth, (req, res) => {
  const n = req.body;
  db.prepare('UPDATE notes SET title=?,content=?,updated_at=? WHERE id=? AND user_email=?')
    .run(n.title, n.content, n.updated_at, req.params.id, req.user.email);
  res.json({ ok: true });
});

app.delete('/api/notes/:id', auth, (req, res) => {
  db.prepare('DELETE FROM notes WHERE id = ? AND user_email = ?').run(req.params.id, req.user.email);
  res.json({ ok: true });
});

// ── Journey Feed ──────────────────────────────────────────
// Returns last 50 events across all users: task completions + comments
app.get('/api/feed', auth, (req, res) => {
  const completions = db.prepare(`
    SELECT 'task_done' as type, t.user_email, u.name as user_name,
           t.subject as title, t.topic as subtitle, t.created_at
    FROM tasks t
    LEFT JOIN users u ON u.email = t.user_email
    WHERE t.completed = 1
  `).all();

  const comments = db.prepare(`
    SELECT 'comment' as type, c.user_email, u.name as user_name,
           c.text as title, t.subject as subtitle, c.created_at
    FROM comments c
    LEFT JOIN users u ON u.email = c.user_email
    LEFT JOIN tasks t ON t.id = c.task_id
  `).all();

  const feed = [...completions, ...comments]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 50);

  res.json(feed);
});

// ── Comments ──────────────────────────────────────────────
app.get('/api/tasks/:id/comments', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM comments WHERE task_id = ? ORDER BY created_at ASC').all(req.params.id);
  res.json(rows);
});

app.post('/api/tasks/:id/comments', auth, (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'text required' });
  const id = Date.now().toString();
  db.prepare('INSERT INTO comments (id,task_id,user_email,text,created_at) VALUES (?,?,?,?,?)')
    .run(id, req.params.id, req.user.email, text.trim(), new Date().toISOString());
  res.json({ id, task_id: req.params.id, user_email: req.user.email, text: text.trim(), created_at: new Date().toISOString() });
});

app.delete('/api/comments/:id', auth, (req, res) => {
  db.prepare('DELETE FROM comments WHERE id = ? AND user_email = ?').run(req.params.id, req.user.email);
  res.json({ ok: true });
});

app.listen(4000, () => console.log('Backend running on http://localhost:4000'));
