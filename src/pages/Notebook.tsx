import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getNotes, createNote, updateNote, deleteNote, type Note } from '../api/client';
import Toast from '../components/Toast';

function fmtDate(s: string) {
  return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function Notebook() {
  const { email } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [active, setActive] = useState<Note | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const refresh = () => getNotes(email!).then(n => setNotes(n));
  useEffect(() => { refresh(); }, [email]);

  const newNote = async () => {
    const n: Note = { id: Date.now().toString(), user_email: email!, title: 'Untitled Note', content: '', updated_at: new Date().toISOString() };
    await createNote(n);
    await refresh();
    setActive(n);
  };

  const handleChange = (field: 'title' | 'content', value: string) => {
    if (!active) return;
    const updated = { ...active, [field]: value, updated_at: new Date().toISOString() };
    setActive(updated);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      await updateNote(updated);
      setNotes(prev => prev.map(n => n.id === updated.id ? updated : n));
    }, 600);
  };

  const remove = async (id: string) => {
    await deleteNote(id);
    if (active?.id === id) setActive(null);
    refresh();
    setToastMsg('Note deleted');
  };

  return (
    <div>
      <div className="page-header">
        <div><h2>Notebook</h2><p className="subtitle">Write and save your study notes</p></div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={newNote}>+ New Note</button>
        </div>
      </div>

      <div className="notebook-layout">
        {/* Notes list */}
        <div className="notes-list-panel">
          <div className="notes-list-header">
            <span>Notes ({notes.length})</span>
          </div>
          <div className="notes-list-scroll">
            {notes.length === 0
              ? <div style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '.85rem' }}>No notes yet. Create one!</div>
              : notes.map(n => (
                <div key={n.id} className={`note-item${active?.id === n.id ? ' active' : ''}`} onClick={() => setActive({ ...n })}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <p className="note-item-title">{n.title || 'Untitled'}</p>
                    <button className="icon-btn danger" style={{ flexShrink: 0 }}
                      onClick={e => { e.stopPropagation(); remove(n.id); }} aria-label="Delete note">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>
                  <p className="note-item-date">{fmtDate(n.updated_at)}</p>
                </div>
              ))
            }
          </div>
        </div>

        {/* Editor */}
        <div className="note-editor-panel">
          {active ? (
            <>
              <div className="note-editor-header">
                <input
                  className="note-title-input"
                  value={active.title}
                  onChange={e => handleChange('title', e.target.value)}
                  placeholder="Note title..."
                />
                <span style={{ fontSize: '.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Auto-saved</span>
              </div>
              <textarea
                className="note-content-input"
                value={active.content}
                onChange={e => handleChange('content', e.target.value)}
                placeholder={"Start writing your notes here...\n\nFormulas, summaries, key points, questions to review..."}
              />
            </>
          ) : (
            <div className="note-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ opacity: .3 }}>
                <path d="M4 19.5A2.5 2.5 0 016.5 17H20" strokeWidth="2" strokeLinecap="round"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" strokeWidth="2"/>
              </svg>
              <p>Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>

      <Toast message={toastMsg} />
    </div>
  );
}
