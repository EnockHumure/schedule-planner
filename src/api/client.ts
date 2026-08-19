import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:4000/api' });

export type Task = {
  id: string;
  user_email: string;
  subject: string;
  topic: string;
  duration: number;
  priority: 'high' | 'medium' | 'low';
  deadline: string;
  start_date: string;
  completed: boolean;
  created_at: string;
};

export type Note = {
  id: string;
  user_email: string;
  title: string;
  content: string;
  updated_at: string;
};

// Tasks
export const getTasks = (email: string) => api.get<Task[]>('/tasks', { params: { email } }).then(r => r.data);
export const createTask = (t: Task) => api.post('/tasks', t);
export const updateTask = (t: Task) => api.put(`/tasks/${t.id}`, t);
export const deleteTask = (id: string) => api.delete(`/tasks/${id}`);

// Notes
export const getNotes = (email: string) => api.get<Note[]>('/notes', { params: { email } }).then(r => r.data);
export const createNote = (n: Note) => api.post('/notes', n);
export const updateNote = (n: Note) => api.put(`/notes/${n.id}`, n);
export const deleteNote = (id: string) => api.delete(`/notes/${id}`);
