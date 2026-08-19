import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:4000/api' });

// Attach JWT to every request
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sp_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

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

export type AuthUser = { id: string; name: string; email: string };

// Auth
export const register = (name: string, email: string, password: string) =>
  api.post<{ token: string; user: AuthUser }>('/auth/register', { name, email, password }).then(r => r.data);

export const login = (email: string, password: string) =>
  api.post<{ token: string; user: AuthUser }>('/auth/login', { email, password }).then(r => r.data);

// Tasks
export const getTasks = () => api.get<Task[]>('/tasks').then(r => r.data);
export const createTask = (t: Omit<Task, 'user_email'>) => api.post('/tasks', t);
export const updateTask = (t: Task) => api.put(`/tasks/${t.id}`, t);
export const deleteTask = (id: string) => api.delete(`/tasks/${id}`);

// Notes
export const getNotes = () => api.get<Note[]>('/notes').then(r => r.data);
export const createNote = (n: Omit<Note, 'user_email'>) => api.post('/notes', n);
export const updateNote = (n: Note) => api.put(`/notes/${n.id}`, n);
export const deleteNote = (id: string) => api.delete(`/notes/${id}`);
