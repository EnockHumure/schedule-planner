import { useState, useEffect, useRef } from 'react';
import { getTasks, createTask, updateTask, deleteTask, getComments, addComment, deleteComment, type Task, type Comment } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

const EMPTY = { subject: '', topic: '', duration: 1, priority: 'medium' as Task['priority'], deadline: '' };

function tomorrow() {
  const d = new Date(); d.setDate(d.getDate() + 1);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function fmtDate(s: string) {
  return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function daysUntil(d: string) { return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000); }

// ── Comments Panel ────────────────────────────────────────
function CommentsPanel({ taskId }: { taskId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = () => getComments(taskId).then(setComments);
  useEffect(() => { load(); }, [taskId]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [comments]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await addComment(taskId, text.trim());
    setText('');
    load();
  };

  const remove = async (id: string) => { await deleteComment(id); load(); };

  return (
    <div className="comments-panel">
      <p className="comments-label">💬 Comments ({comments.length})</p>
      <div className="comments-list">
        {comments.length === 0
          ? <p className="comments-empty">No comments yet. How is this task going?</p>
          : comments.map(c => (
            <div key={c.id} className="comment-item">
              <div className="comment-body">
                <span className="comment-author">{c.user_email.split('@')[0]}</span>
                <span className="comment-text">{c.text}</span>
                <span className="comment-date">{fmtDate(c.created_at)}</span>
              </div>
              {c.user_email === user?.email && (
                <button className="icon-btn danger" onClick={() => remove(c.id)} aria-label="Delete comment">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </button>
              )}
            </div>
          ))
        }
        <div ref={bottomRef} />
      </div>
      <form className="comment-form" onSubmit={submit}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Add a comment about this task..."
        />
        <button type="submit" className="btn btn-primary" disabled={!text.trim()}>Post</button>
      </form>
    </div>
  );
}

// ── Task Card ─────────────────────────────────────────────
export function TaskCard({ task, onEdit, onDelete, onToggle }: { task: Task; onEdit: () => void; onDelete: () => void; onToggle: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const days = daysUntil(task.deadline);
  const overdue = days < 0 && !task.completed;

  return (
    <div className={`task-card priority-${task.priority}${task.completed ? ' completed' : ''}`}>
      <div className="task-header">
        <div className="task-title">
          <h4>{task.subject}</h4>
          <p className="task-topic">{task.topic}</p>
        </div>
        <div className="task-actions">
          <button className="icon-btn" onClick={onEdit} aria-label="Edit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeWidth="2" strokeLinecap="round"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          <button className="icon-btn" onClick={onToggle} aria-label="Toggle complete">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              {task.completed
                ? <><path d="M22 11.08V12a10 10 0 11-5.93-9.14" strokeWidth="2"/><path d="M22 4L12 14.01l-3-3" strokeWidth="2" strokeLinecap="round"/></>
                : <circle cx="12" cy="12" r="10" strokeWidth="2"/>}
            </svg>
          </button>
          <button className="icon-btn danger" onClick={onDelete} aria-label="Delete">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          <button className="icon-btn" onClick={() => setExpanded(e => !e)} aria-label="Toggle comments">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="task-meta">
        <span className="task-meta-item">⏱ {task.duration}h</span>
        <span className="task-meta-item">
          📅 {fmtDate(task.deadline)}
          {overdue && <span className="overdue"> (Overdue)</span>}
          {!task.completed && days === 0 && <span className="due-soon"> (Today)</span>}
          {!task.completed && days === 1 && <span className="due-soon"> (Tomorrow)</span>}
        </span>
        <span className={`badge ${task.priority}`}>{task.priority}</span>
      </div>

      {expanded && <CommentsPanel taskId={task.id} />}
    </div>
  );
}

// ── Tasks Page ────────────────────────────────────────────
export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState({ ...EMPTY, deadline: tomorrow() });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const toast = (m: string) => setToastMsg(m);
  const refresh = () => getTasks().then(setTasks);
  useEffect(() => { refresh(); }, []);

  const openAdd = () => { setEditing(null); setForm({ ...EMPTY, deadline: tomorrow() }); setModal(true); };
  const openEdit = (t: Task) => {
    setEditing(t);
    setForm({ subject: t.subject, topic: t.topic, duration: t.duration, priority: t.priority, deadline: t.deadline });
    setModal(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const startDate = new Date(new Date(form.deadline).getTime() - form.duration * 3600000).toISOString();
    if (editing) {
      await updateTask({ ...editing, ...form, start_date: startDate });
      toast('Task updated!');
    } else {
      await createTask({ id: Date.now().toString(), ...form, start_date: startDate, completed: false, created_at: now });
      toast('Task added!');
    }
    setModal(false);
    refresh();
  };

  const toggle = async (t: Task) => {
    await updateTask({ ...t, completed: !t.completed });
    toast(t.completed ? 'Marked pending' : 'Task completed! 🎉');
    refresh();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteTask(deleteId);
    setDeleteId(null);
    toast('Task deleted');
    refresh();
  };

  const visible = tasks
    .filter(t =>
      (filter === 'all' || t.priority === filter) &&
      (t.subject.toLowerCase().includes(search.toLowerCase()) || t.topic.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });

  return (
    <div>
      <div className="page-header">
        <div><h2>Tasks</h2><p className="subtitle">Manage your study tasks — click 💬 to add comments</p></div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={openAdd}>+ Add Task</button>
        </div>
      </div>

      <div className="controls-bar">
        <div className="search-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="8" strokeWidth="2"/>
            <path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="task-list">
        {visible.length === 0
          ? <div className="empty-state"><h3>No tasks yet</h3><p>Add your first study task to get started!</p></div>
          : visible.map(t => (
            <TaskCard key={t.id} task={t}
              onEdit={() => openEdit(t)}
              onDelete={() => setDeleteId(t.id)}
              onToggle={() => toggle(t)}
            />
          ))
        }
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Task' : 'Add Task'} onClose={() => setModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" form="task-form" type="submit">Save</button>
            </>
          }>
          <form id="task-form" onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>Subject</label>
              <input required value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="e.g. Mathematics"/>
            </div>
            <div className="form-group">
              <label>Topic</label>
              <input required value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} placeholder="e.g. Calculus - Derivatives"/>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Duration (h)</label>
                <input type="number" min="0.5" step="0.5" required value={form.duration} onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))}/>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Deadline</label>
              <input type="datetime-local" required value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}/>
            </div>
          </form>
        </Modal>
      )}

      {deleteId && (
        <Modal title="Confirm Delete" onClose={() => setDeleteId(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Delete</button>
            </>
          }>
          <p>Are you sure you want to delete this task? This cannot be undone.</p>
        </Modal>
      )}

      <Toast message={toastMsg} />
    </div>
  );
}
