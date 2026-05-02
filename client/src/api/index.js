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

// Channel analytics (no user required)
export const getChannelSummary = (params) =>
  api.get('/activity/channel/summary', { params }).then((r) => r.data);

export const getChannelByDay = (params) =>
  api.get('/activity/channel/by-day', { params }).then((r) => r.data);

export const getChannelByHour = (params) =>
  api.get('/activity/channel/by-hour', { params }).then((r) => r.data);

export const getChannelTopUsers = (params) =>
  api.get('/activity/channel/top-users', { params }).then((r) => r.data);
