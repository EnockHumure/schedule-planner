import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getTasks, createTask, updateTask, deleteTask, type Task } from '../api/client';
import { TaskCard } from './Tasks';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

function tomorrow() {
  const d = new Date(); d.setDate(d.getDate() + 1);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

const EMPTY = { subject: '', topic: '', duration: 1, priority: 'medium' as Task['priority'], deadline: '' };

export default function Dashboard() {
  const { email } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState({ ...EMPTY, deadline: tomorrow() });
  const [smartPlan, setSmartPlan] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const toast = (m: string) => setToastMsg(m);
  const refresh = () => getTasks(email!).then(setTasks);
  useEffect(() => { refresh(); }, []);

  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const hours = tasks.reduce((s, t) => s + t.duration, 0);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const recent = [...tasks].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);

  const openAdd = () => { setEditing(null); setForm({ ...EMPTY, deadline: tomorrow() }); setModal(true); };
  const openEdit = (t: Task) => { setEditing(t); setForm({ subject: t.subject, topic: t.topic, duration: t.duration, priority: t.priority, deadline: t.deadline }); setModal(true); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const startDate = new Date(new Date(form.deadline).getTime() - form.duration * 3600000).toISOString();
    if (editing) { await updateTask({ ...editing, ...form, start_date: startDate }); toast('Task updated!'); }
    else { await createTask({ id: Date.now().toString(), user_email: email!, ...form, start_date: startDate, completed: false, created_at: new Date().toISOString() }); toast('Task added!'); }
    setModal(false); refresh();
  };

  const toggle = async (t: Task) => { await updateTask({ ...t, completed: !t.completed }); toast(t.completed ? 'Marked pending' : 'Task completed! 🎉'); refresh(); };
  const confirmDelete = async () => { if (!deleteId) return; await deleteTask(deleteId); setDeleteId(null); toast('Task deleted'); refresh(); };

  const smartTasks = [...tasks.filter(t => !t.completed)].sort((a, b) => {
    const score = (t: Task) => {
      const h = (new Date(t.deadline).getTime() - Date.now()) / 3600000;
      let s = ({ high: 30, medium: 20, low: 10 }[t.priority]);
      if (h < 0) s += 50; else if (h < 24) s += 20;
      return s - h / 24;
    };
    return score(b) - score(a);
  }).slice(0, 5);

  const exportData = () => {
    const a = document.createElement('a');
    a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(tasks, null, 2));
    a.download = 'study_tasks.json'; a.click();
  };

  const STATS = [
    { label: 'Total Tasks', value: total, bg: 'linear-gradient(135deg,#667eea,#764ba2)' },
    { label: 'Completed', value: completed, bg: 'linear-gradient(135deg,#f093fb,#f5576c)' },
    { label: 'Pending', value: pending, bg: 'linear-gradient(135deg,#4facfe,#00f2fe)' },
    { label: 'Study Hours', value: hours.toFixed(1), bg: 'linear-gradient(135deg,#fa709a,#fee140)' },
  ];

  return (
    <div>
      <div className="page-header">
        <div><h2>Dashboard</h2><p className="subtitle">Track your study progress</p></div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={exportData}>↓ Export</button>
          <button className="btn btn-secondary" onClick={() => setSmartPlan(true)}>✦ Smart Plan</button>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Task</button>
        </div>
      </div>

      <div className="stats-grid">
        {STATS.map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.bg }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white">
                <path d="M9 11l3 3L22 4" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div><p className="stat-label">{s.label}</p><p className="stat-value">{s.value}</p></div>
          </div>
        ))}
      </div>

      <div className="progress-card">
        <h3>Overall Progress</h3>
        <div className="progress-bar-wrap"><div className="progress-bar-fill" style={{ width: `${pct}%` }}/></div>
        <p className="progress-text">{pct}% Complete</p>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1.25rem' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Recent Tasks</h3>
        <div className="task-list">
          {recent.length === 0
            ? <div className="empty-state"><h3>No tasks yet</h3><p>Add your first task!</p></div>
            : recent.map(t => <TaskCard key={t.id} task={t} onEdit={() => openEdit(t)} onDelete={() => setDeleteId(t.id)} onToggle={() => toggle(t)} />)
          }
        </div>
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Task' : 'Add Task'} onClose={() => setModal(false)}
          footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" form="dash-task-form" type="submit">Save</button></>}>
          <form id="dash-task-form" onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group"><label>Subject</label><input required value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="e.g. Mathematics"/></div>
            <div className="form-group"><label>Topic</label><input required value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} placeholder="e.g. Calculus"/></div>
            <div className="form-row">
              <div className="form-group"><label>Duration (h)</label><input type="number" min="0.5" step="0.5" required value={form.duration} onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))}/></div>
              <div className="form-group"><label>Priority</label>
                <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}>
                  <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                </select>
              </div>
            </div>
            <div className="form-group"><label>Deadline</label><input type="datetime-local" required value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}/></div>
          </form>
        </Modal>
      )}

      {smartPlan && (
        <Modal title="✦ Smart Plan" onClose={() => setSmartPlan(false)}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '.5rem', fontSize: '.875rem' }}>Top tasks ranked by priority & deadline urgency:</p>
          <div className="task-list">
            {smartTasks.length === 0
              ? <p style={{ color: 'var(--text-secondary)' }}>No pending tasks!</p>
              : smartTasks.map(t => <TaskCard key={t.id} task={t} onEdit={() => {}} onDelete={() => {}} onToggle={() => toggle(t)} />)
            }
          </div>
        </Modal>
      )}

      {deleteId && (
        <Modal title="Confirm Delete" onClose={() => setDeleteId(null)}
          footer={<><button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button><button className="btn btn-danger" onClick={confirmDelete}>Delete</button></>}>
          <p>Are you sure you want to delete this task?</p>
        </Modal>
      )}

      <Toast message={toastMsg} />
    </div>
  );
}
