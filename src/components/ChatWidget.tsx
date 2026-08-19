import { useState, useRef, useEffect } from 'react';

const RESPONSES: Record<string, string> = {
  'hello|hi': "Hello! I'm here to help you study. Ask me for a plan or advice.",
  'plan|schedule': "Check the Smart Plan button on the Dashboard — it ranks your tasks by urgency!",
  'math|calculus': "Break problems into small steps and use the Pomodoro technique (25 min focus).",
  'tired|break': "Take a 5-10 min break. Stretch, drink water, then come back fresh.",
  'thank': "You're welcome! Keep going 💪",
};

function getReply(text: string) {
  const lower = text.toLowerCase();
  for (const [keys, reply] of Object.entries(RESPONSES)) {
    if (keys.split('|').some(k => lower.includes(k))) return reply;
  }
  const generic = [
    "Have you broken that into smaller tasks?",
    "Prioritize your most urgent deadlines first.",
    "Stay hydrated while studying!",
    "Is there anything else I can help you organize?",
  ];
  return generic[Math.floor(Math.random() * generic.length)];
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ text: "Hi! I'm your study assistant. Ask me anything.", from: 'ai' }]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { text: input.trim(), from: 'user' };
    setMsgs(m => [...m, userMsg]);
    setInput('');
    setTimeout(() => setMsgs(m => [...m, { text: getReply(userMsg.text), from: 'ai' }]), 600);
  };

  return (
    <div className="chat-widget">
      {open && (
        <div className="chat-window">
          <div className="chat-header">
            <span>AI Assistant</span>
            <button className="icon-btn" onClick={() => setOpen(false)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="chat-messages">
            {msgs.map((m, i) => <div key={i} className={`msg ${m.from}`}>{m.text}</div>)}
            <div ref={bottomRef} />
          </div>
          <form className="chat-form" onSubmit={send}>
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message..." />
            <button type="submit">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </form>
        </div>
      )}
      <button className="chat-toggle" onClick={() => setOpen(o => !o)} aria-label="Toggle chat">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
