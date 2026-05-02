const svc = require('../services/activityService');
const logger = require('../db/logger');

function getDateRange(query) {
  const to = query.to || new Date().toISOString().split('T')[0];
  const from =
    query.from ||
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  return { from, to };
}

function validate(query, res) {
  const { channel, user } = query;
  if (!channel || !user) {
    res.status(400).json({ error: 'channel and user are required' });
    return false;
  }
  return true;
}

async function summary(req, res, next) {
  try {
    if (!validate(req.query, res)) return;
    const { from, to } = getDateRange(req.query);
    const data = await svc.getSummary(req.query.channel, req.query.user, from, to);
    res.json({ data, from, to });
  } catch (err) {
    logger.error('summary error', { err: err.message });
    next(err);
  }
}

async function byDay(req, res, next) {
  try {
    if (!validate(req.query, res)) return;
    const { from, to } = getDateRange(req.query);
    const data = await svc.getByDay(req.query.channel, req.query.user, from, to);
    res.json({ data, from, to });
  } catch (err) {
    logger.error('byDay error', { err: err.message });
    next(err);
  }
}

async function byHour(req, res, next) {
  try {
    if (!validate(req.query, res)) return;
    const { from, to } = getDateRange(req.query);
    const data = await svc.getByHour(req.query.channel, req.query.user, from, to);
    res.json({ data, from, to });
  } catch (err) {
    logger.error('byHour error', { err: err.message });
    next(err);
  }
}

async function messages(req, res, next) {
  try {
    if (!validate(req.query, res)) return;
    const { from, to } = getDateRange(req.query);
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const data = await svc.getMessages(
      req.query.channel, req.query.user, from, to, page, limit
    );
    res.json(data);
  } catch (err) {
    logger.error('messages error', { err: err.message });
    next(err);
  }
}

async function searchUsers(req, res, next) {
  try {
    const q = req.query.q || '';
    if (q.length < 2) return res.json([]);
    const data = await svc.searchUsers(q);
    res.json(data);
  } catch (err) {
    logger.error('searchUsers error', { err: err.message });
    next(err);
  }
}

module.exports = { summary, byDay, byHour, messages, searchUsers };
