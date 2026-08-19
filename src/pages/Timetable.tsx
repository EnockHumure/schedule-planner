import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getTasks, type Task } from '../api/client';

const DAYS = ['Time', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 11 }, (_, i) => i + 8); // 8am–6pm

function fmtHour(h: number) {
  const p = h >= 12 ? 'PM' : 'AM';
  return `${h > 12 ? h - 12 : h} ${p}`;
}

function getSlotTasks(tasks: Task[], dayOfWeek: number, hour: number) {
  const now = new Date();
  const curDay = now.getDay() || 7;
  const target = new Date(now);
  target.setDate(now.getDate() - (curDay - dayOfWeek));
  target.setHours(hour, 0, 0, 0);
  const slotStart = target.getTime();
  const slotEnd = slotStart + 3600000;

  return tasks.filter(t => {
    if (t.completed) return false;
    const end = new Date(t.deadline).getTime();
    const start = end - t.duration * 3600000;
    return start < slotEnd && end > slotStart;
  });
}

export default function Timetable() {
  const { email } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => { getTasks(email!).then(setTasks); }, []);

  return (
    <div>
      <div className="page-header">
        <div><h2>Weekly Timetable</h2><p className="subtitle">Your study schedule at a glance</p></div>
      </div>
      <div className="timetable-wrap">
        <div className="timetable">
          {DAYS.map(d => <div key={d} className="tt-cell tt-header">{d}</div>)}
          {HOURS.map(hour => (
            <>
              <div key={`t${hour}`} className="tt-cell tt-time">{fmtHour(hour)}</div>
              {[1,2,3,4,5,6,7].map(day => {
                const slot = getSlotTasks(tasks, day, hour);
                return (
                  <div key={`${day}-${hour}`} className="tt-cell">
                    {slot.map(t => <div key={t.id} className="tt-task" title={`${t.subject}: ${t.topic}`}>{t.subject}</div>)}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>
    </div>
  );
}
