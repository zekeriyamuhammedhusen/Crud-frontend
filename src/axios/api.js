import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Users API ───────────────────────────────────────────────

export const getUsers = (params = {}) =>
  api.get('/users', { params }).then((r) => r.data);

export const getUserById = (id) =>
  api.get(`/users/${id}`).then((r) => r.data);

export const createUser = (data) =>
  api.post('/users', data).then((r) => r.data);

export const updateUser = (id, data) =>
  api.put(`/users/${id}`, data).then((r) => r.data);

export const deleteUser = (id) =>
  api.delete(`/users/${id}`).then((r) => r.data);

export const bulkDeleteUsers = (ids) =>
  api.delete('/users', { data: { ids } }).then((r) => r.data);

export default api;