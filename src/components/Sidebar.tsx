import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="3" y="3" width="7" height="7" strokeWidth="2"/><rect x="14" y="3" width="7" height="7" strokeWidth="2"/>
      <rect x="14" y="14" width="7" height="7" strokeWidth="2"/><rect x="3" y="14" width="7" height="7" strokeWidth="2"/>
    </svg>
  )},
  { path: '/tasks', label: 'Tasks', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M9 11l3 3L22 4" strokeWidth="2" strokeLinecap="round"/>
      <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )},
  { path: '/timetable', label: 'Timetable', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <rect x="3" y="4" width="18" height="18" rx="2" strokeWidth="2"/>
      <path d="M16 2v4M8 2v4M3 10h18" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )},
  { path: '/notebook', label: 'Notebook', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
      <path d="M4 19.5A2.5 2.5 0 016.5 17H20" strokeWidth="2" strokeLinecap="round"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" strokeWidth="2"/>
    </svg>
  )},
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger */}
      <button className="hamburger" style={{ position:'fixed', top:'1rem', left:'1rem', zIndex:200 }} onClick={() => setOpen(o=>!o)}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M3 12h18M3 6h18M3 18h18" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="url(#g)"/>
              <path d="M10 16L14 20L22 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              <defs><linearGradient id="g" x1="0" y1="0" x2="32" y2="32">
                <stop offset="0%" stopColor="#667eea"/><stop offset="100%" stopColor="#764ba2"/>
              </linearGradient></defs>
            </svg>
            <h1>SchedulePlan</h1>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button
              key={n.path}
              className={`nav-item${pathname === n.path ? ' active' : ''}`}
              onClick={() => { navigate(n.path); setOpen(false); }}
            >
              {n.icon}<span>{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <label className="theme-switch" aria-label="Toggle theme">
            <input type="checkbox" checked={!dark} onChange={toggle}/>
            <span className="slider"/>
          </label>
          <span style={{ fontSize: '.8rem', color: 'var(--text-secondary)' }}>Theme</span>
          <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={logout} title={`Logout (${user?.name})`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
}
