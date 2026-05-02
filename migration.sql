-- Таблицы (если ещё не созданы)
CREATE TABLE IF NOT EXISTS users (
  id   BIGINT PRIMARY KEY,
  name TEXT
);

CREATE TABLE IF NOT EXISTS messages (
  timestamp  TIMESTAMP NOT NULL,
  channel_id BIGINT NOT NULL,
  author_id  BIGINT NOT NULL,
  message    TEXT
);

-- Индексы для ускорения аналитических запросов
CREATE INDEX IF NOT EXISTS idx_messages_channel_author_time
  ON messages (channel_id, author_id, timestamp);

CREATE INDEX IF NOT EXISTS idx_messages_timestamp
  ON messages (timestamp);

CREATE INDEX IF NOT EXISTS idx_messages_channel_time
  ON messages (channel_id, timestamp);

CREATE INDEX IF NOT EXISTS idx_users_name
  ON users (name);
