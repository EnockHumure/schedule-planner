import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function Landing() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) login(email.trim());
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
          <form onSubmit={submit}>
            <input
              type="email" required
              placeholder="Enter your email to continue"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Start Planning</button>
          </form>
          <p className="auth-note">No password needed. Quick and easy access.</p>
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
