import { useState, useEffect } from 'react';
import { getFeed, type FeedItem } from '../api/client';

function timeAgo(s: string) {
  const diff = (Date.now() - new Date(s).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function avatar(name: string) {
  return name ? name.charAt(0).toUpperCase() : '?';
}

export default function Journey() {
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFeed().then(setFeed).finally(() => setLoading(false));
    const t = setInterval(() => getFeed().then(setFeed), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <div className="page-header">
        <div><h2>Journey</h2><p className="subtitle">See what everyone is working on — live activity feed</p></div>
        <button className="btn btn-secondary" onClick={() => getFeed().then(setFeed)}>↻ Refresh</button>
      </div>

      {loading && <p style={{ color: 'var(--text-secondary)' }}>Loading feed...</p>}

      {!loading && feed.length === 0 && (
        <div className="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="9" cy="7" r="4" strokeWidth="2"/>
            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <h3>No activity yet</h3>
          <p>Complete tasks or post comments to see the feed.</p>
        </div>
      )}

      <div className="feed-list">
        {feed.map((item, i) => (
          <div key={i} className="feed-item">
            <div className="feed-avatar">{avatar(item.user_name || item.user_email)}</div>
            <div className="feed-body">
              <div className="feed-header">
                <span className="feed-name">{item.user_name || item.user_email.split('@')[0]}</span>
                <span className={`feed-badge ${item.type}`}>
                  {item.type === 'task_done' ? '✅ Completed task' : '💬 Commented'}
                </span>
                <span className="feed-time">{timeAgo(item.created_at)}</span>
              </div>
              <p className="feed-title">{item.title}</p>
              {item.subtitle && <p className="feed-subtitle">{item.subtitle}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
