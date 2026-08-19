import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { login, register } from '../api/client';

export default function Landing() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k: string, v: string) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = mode === 'login'
        ? await login(form.email, form.password)
        : await register(form.name, form.email, form.password);
      setSession(data.token, data.user);
      navigate('/tasks', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="logo">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="url(#g)"/>
            <path d="M10 16L14 20L22 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <defs><linearGradient id="g" x1="0" y1="0" x2="32" y2="32">
              <stop offset="0%" stopColor="#667eea"/><stop offset="100%" stopColor="#764ba2"/>
            </linearGradient></defs>
          </svg>
          <h1 style={{ fontFamily: 'Poppins', fontSize: '1rem' }}>SchedulePlan</h1>
        </div>
      </nav>

      <div className="hero">
        <h1>Take Control of Your Time,<br/>Succeed in Your Exams</h1>
        <p>A smart study planner for students. Organize tasks, manage deadlines, take notes, and get intelligent daily guidance.</p>

        <div className="auth-box">
          {/* Tab switcher */}
          <div style={{ display: 'flex', marginBottom: '1.25rem', background: 'var(--surface2)', borderRadius: '8px', padding: '3px' }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(''); }}
                style={{
                  flex: 1, padding: '.45rem', border: 'none', borderRadius: '6px', cursor: 'pointer',
                  fontWeight: 600, fontSize: '.85rem', transition: 'all .2s',
                  background: mode === m ? 'var(--primary-gradient)' : 'transparent',
                  color: mode === m ? '#fff' : 'var(--text-secondary)',
                }}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            {mode === 'register' && (
              <input
                required placeholder="Full name"
                value={form.name} onChange={e => set('name', e.target.value)}
              />
            )}
            <input
              type="email" required placeholder="Email address"
              value={form.email} onChange={e => set('email', e.target.value)}
            />
            <input
              type="password" required placeholder="Password" minLength={6}
              value={form.password} onChange={e => set('password', e.target.value)}
            />
            {error && <p style={{ color: 'var(--priority-high)', fontSize: '.82rem', margin: 0 }}>{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="auth-note">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <span style={{ color: 'var(--primary)', cursor: 'pointer' }} onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </span>
          </p>
        </div>

        <div className="features-grid">
          {[
            { title: 'Smart Schedule', desc: 'Visual timetable that tracks deadlines.' },
            { title: 'Study Notebook', desc: 'Write and save notes for each subject.' },
            { title: 'Smart Plan', desc: 'AI-ranked tasks by priority & deadline.' },
          ].map(f => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white">
                  <path d="M9 11l3 3L22 4" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
