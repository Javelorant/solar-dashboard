import axios from 'axios';

const h = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export const authService = {
  login:    (email, password) => axios.post('/api/auth/login',    { email, password }).then(r => r.data),
  register: (name, email, pw) => axios.post('/api/auth/register', { name, email, password: pw }).then(r => r.data),
  getMe:    (token)           => axios.get('/api/auth/me', h(token)).then(r => r.data),
  addSite:  (data, token)     => axios.post('/api/auth/sites', data, h(token)).then(r => r.data),
};
