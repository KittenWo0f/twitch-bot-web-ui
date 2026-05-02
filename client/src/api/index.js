import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const searchUsers = (q) =>
  api.get('/users/search', { params: { q } }).then((r) => r.data);

export const getSummary = (params) =>
  api.get('/activity/summary', { params }).then((r) => r.data);

export const getByDay = (params) =>
  api.get('/activity/by-day', { params }).then((r) => r.data);

export const getByHour = (params) =>
  api.get('/activity/by-hour', { params }).then((r) => r.data);

export const getMessages = (params) =>
  api.get('/activity/messages', { params }).then((r) => r.data);
