const pool = require('../db/pool');

const BASE_JOIN = `
  FROM messages m
  JOIN users uc ON uc.id = m.channel_id
  JOIN users ua ON ua.id = m.author_id
  WHERE uc.name = $1
    AND ua.name = $2
    AND m.timestamp BETWEEN $3 AND $4
`;

const CHANNEL_BASE_JOIN = `
  FROM messages m
  JOIN users uc ON uc.id = m.channel_id
  WHERE uc.name = $1
    AND m.timestamp BETWEEN $2 AND $3
`;

async function getSummary(channel, user, from, to) {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*)                                        AS total_messages,
       COUNT(DISTINCT DATE(m.timestamp))               AS active_days,
       MIN(m.timestamp)                                AS first_message,
       MAX(m.timestamp)                                AS last_message,
       ROUND(COUNT(*) / NULLIF(
         EXTRACT(DAY FROM ($4::timestamp - $3::timestamp)) + 1, 0
       ), 2)                                           AS avg_per_day
     ${BASE_JOIN}`,
    [channel, user, from, to]
  );
  return rows[0];
}

async function getByDay(channel, user, from, to) {
  const { rows } = await pool.query(
    `SELECT DATE(m.timestamp) AS day, COUNT(*) AS cnt
     ${BASE_JOIN}
     GROUP BY day
     ORDER BY day`,
    [channel, user, from, to]
  );
  return rows;
}

async function getByHour(channel, user, from, to) {
  const { rows } = await pool.query(
    `SELECT EXTRACT(HOUR FROM m.timestamp)::int AS hour, COUNT(*) AS cnt
     ${BASE_JOIN}
     GROUP BY hour
     ORDER BY hour`,
    [channel, user, from, to]
  );
  return rows;
}

async function getMessages(channel, user, from, to, page = 1, limit = 20) {
  const offset = (page - 1) * limit;

  const [dataRes, countRes] = await Promise.all([
    pool.query(
      `SELECT m.timestamp, m.message
       ${BASE_JOIN}
       ORDER BY m.timestamp DESC
       LIMIT $5 OFFSET $6`,
      [channel, user, from, to, limit, offset]
    ),
    pool.query(
      `SELECT COUNT(*) AS total ${BASE_JOIN}`,
      [channel, user, from, to]
    ),
  ]);

  return {
    data: dataRes.rows,
    total: parseInt(countRes.rows[0].total, 10),
    page,
    limit,
    pages: Math.ceil(countRes.rows[0].total / limit),
  };
}

async function searchUsers(q) {
  const { rows } = await pool.query(
    `SELECT id, name FROM users WHERE name ILIKE $1 ORDER BY name LIMIT 10`,
    [`%${q}%`]
  );
  return rows;
}

async function getChannelSummary(channel, from, to) {
  const { rows } = await pool.query(
    `SELECT
       COUNT(*)                                        AS total_messages,
       COUNT(DISTINCT DATE(m.timestamp))               AS active_days,
       MIN(m.timestamp)                                AS first_message,
       MAX(m.timestamp)                                AS last_message,
       ROUND(COUNT(*) / NULLIF(
         EXTRACT(DAY FROM ($3::timestamp - $2::timestamp)) + 1, 0
       ), 2)                                           AS avg_per_day,
       COUNT(DISTINCT m.author_id)                     AS unique_users
     ${CHANNEL_BASE_JOIN}`,
    [channel, from, to]
  );
  return rows[0];
}

async function getChannelByDay(channel, from, to) {
  const { rows } = await pool.query(
    `SELECT DATE(m.timestamp) AS day, COUNT(*) AS cnt
     ${CHANNEL_BASE_JOIN}
     GROUP BY day
     ORDER BY day`,
    [channel, from, to]
  );
  return rows;
}

async function getChannelByHour(channel, from, to) {
  const { rows } = await pool.query(
    `SELECT EXTRACT(HOUR FROM m.timestamp)::int AS hour, COUNT(*) AS cnt
     ${CHANNEL_BASE_JOIN}
     GROUP BY hour
     ORDER BY hour`,
    [channel, from, to]
  );
  return rows;
}

async function getTopUsers(channel, from, to, limit = 10) {
  const { rows } = await pool.query(
    `SELECT ua.name AS user, COUNT(*) AS message_count
     FROM messages m
     JOIN users uc ON uc.id = m.channel_id
     JOIN users ua ON ua.id = m.author_id
     WHERE uc.name = $1
       AND m.timestamp BETWEEN $2 AND $3
     GROUP BY ua.id, ua.name
     ORDER BY message_count DESC
     LIMIT $4`,
    [channel, from, to, limit]
  );
  return rows;
}

module.exports = { 
  getSummary, 
  getByDay, 
  getByHour, 
  getMessages, 
  searchUsers,
  getChannelSummary,
  getChannelByDay,
  getChannelByHour,
  getTopUsers
};
