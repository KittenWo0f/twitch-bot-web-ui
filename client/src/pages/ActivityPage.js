import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import AutocompleteInput from '../components/AutocompleteInput';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/Skeletons';
import { getSummary, getByDay, getByHour, getMessages } from '../api';

const DEFAULT_FROM = () => {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().split('T')[0];
};
const DEFAULT_TO = () => new Date().toISOString().split('T')[0];

function StatCard({ label, value, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? '—'}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">🔍</div>
      <p>{message}</p>
    </div>
  );
}

function formatDate(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const PURPLE = '#9147ff';
const PURPLE_LIGHT = '#bf94ff';

export default function ActivityPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [form, setForm] = useState({
    channel: searchParams.get('channel') || '',
    user:    searchParams.get('user')    || '',
    from:    searchParams.get('from')    || DEFAULT_FROM(),
    to:      searchParams.get('to')      || DEFAULT_TO(),
  });

  const [loading, setLoading] = useState(false);
  const [summary,  setSummary]  = useState(null);
  const [byDay,    setByDay]    = useState(null);
  const [byHour,   setByHour]   = useState(null);
  const [msgs,     setMsgs]     = useState(null);
  const [page,     setPage]     = useState(1);
  const [error,    setError]    = useState('');

  const canFetch = form.channel.length >= 2 && form.user.length >= 2;

  const fetchAll = useCallback(async (params, pg = 1) => {
    setLoading(true);
    setError('');
    try {
      const [s, d, h, m] = await Promise.all([
        getSummary(params),
        getByDay(params),
        getByHour(params),
        getMessages({ ...params, page: pg, limit: 20 }),
      ]);
      setSummary(s.data);
      setByDay(d.data);
      setByHour(h.data);
      setMsgs(m);
    } catch (e) {
      setError('Ошибка при загрузке данных. Проверьте соединение с сервером.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmit = () => {
    if (!canFetch) return;
    setPage(1);
    setSearchParams(form);
    fetchAll(form, 1);
  };

  const handlePageChange = async (newPage) => {
    setPage(newPage);
    try {
      const m = await getMessages({ ...form, page: newPage, limit: 20 });
      setMsgs(m);
    } catch (_) {}
  };

  // Auto-fetch if URL has params
  useEffect(() => {
    if (form.channel && form.user) fetchAll(form, 1);
  }, []); // eslint-disable-line

  const hasData = summary && parseInt(summary.total_messages, 10) > 0;

  // Fill hour gaps 0–23
  const hourData = Array.from({ length: 24 }, (_, i) => {
    const found = (byHour || []).find((r) => parseInt(r.hour, 10) === i);
    return { hour: `${i}ч`, cnt: found ? parseInt(found.cnt, 10) : 0 };
  });

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Анализ активности</h1>
        <p className="page-desc">Статистика пользователя в канале за выбранный период</p>
      </div>

      {/* FORM */}
      <div className="form-card">
        <div className="form-row">
          <AutocompleteInput
            label="Канал (стример)"
            value={form.channel}
            onChange={(v) => setForm((f) => ({ ...f, channel: v }))}
            placeholder="Введите имя канала..."
          />
          <AutocompleteInput
            label="Пользователь (зритель)"
            value={form.user}
            onChange={(v) => setForm((f) => ({ ...f, user: v }))}
            placeholder="Введите имя пользователя..."
          />
          <div className="field-group">
            <label className="field-label">Период с</label>
            <input
              className="field-input"
              type="date"
              value={form.from}
              onChange={(e) => setForm((f) => ({ ...f, from: e.target.value }))}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Период по</label>
            <input
              className="field-input"
              type="date"
              value={form.to}
              onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))}
            />
          </div>
        </div>
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={!canFetch || loading}
        >
          {loading ? 'Загрузка...' : 'Показать статистику'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* RESULTS */}
      {!summary && !loading && (
        <EmptyState message="Введите канал и пользователя, чтобы увидеть статистику" />
      )}

      {loading && (
        <>
          <div className="stats-grid">
            {[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
          <div className="charts-row">
            <SkeletonChart /><SkeletonChart />
          </div>
          <SkeletonTable />
        </>
      )}

      {!loading && summary && !hasData && (
        <EmptyState message={`Пользователь «${form.user}» не писал в канале «${form.channel}» за выбранный период`} />
      )}

      {!loading && hasData && (
        <>
          {/* SUMMARY CARDS */}
          <div className="stats-grid">
            <StatCard label="Всего сообщений"  value={summary.total_messages} />
            <StatCard label="Активных дней"    value={summary.active_days} />
            <StatCard label="Среднее в день"   value={summary.avg_per_day} />
            <StatCard label="Первое сообщение" value={formatDate(summary.first_message)} />
            <StatCard label="Последнее сообщение" value={formatDate(summary.last_message)} />
          </div>

          {/* CHARTS */}
          <div className="charts-row">
            <div className="chart-card">
              <h2 className="chart-title">Активность по дням</h2>
              {byDay && byDay.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={byDay} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis
                      dataKey="day"
                      tick={{ fill: '#adadb8', fontSize: 10 }}
                      angle={-40}
                      textAnchor="end"
                      interval="preserveStartEnd"
                    />
                    <YAxis tick={{ fill: '#adadb8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: '#18181b', border: '1px solid #3d3d46', borderRadius: 8 }}
                      labelStyle={{ color: '#efeff1' }}
                      itemStyle={{ color: PURPLE_LIGHT }}
                    />
                    <Bar dataKey="cnt" fill={PURPLE} radius={[3, 3, 0, 0]} name="Сообщений" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState message="Нет данных" />
              )}
            </div>

            <div className="chart-card">
              <h2 className="chart-title">Активность по часам</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={hourData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="hour" tick={{ fill: '#adadb8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#adadb8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#18181b', border: '1px solid #3d3d46', borderRadius: 8 }}
                    labelStyle={{ color: '#efeff1' }}
                    itemStyle={{ color: PURPLE_LIGHT }}
                  />
                  <Bar dataKey="cnt" name="Сообщений" radius={[3, 3, 0, 0]}>
                    {hourData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.cnt === 0 ? '#2a2a35' : PURPLE}
                        opacity={entry.cnt === 0 ? 0.3 : 0.7 + 0.3 * (entry.cnt / Math.max(...hourData.map(d => d.cnt) || 1))}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* MESSAGES TABLE */}
          <div className="table-card">
            <h2 className="chart-title">Последние сообщения</h2>
            <div className="table-wrap">
              <table className="msg-table">
                <thead>
                  <tr>
                    <th>Дата и время</th>
                    <th>Сообщение</th>
                  </tr>
                </thead>
                <tbody>
                  {msgs && msgs.data.map((m, i) => (
                    <tr key={i}>
                      <td className="td-time">{formatDate(m.timestamp)}</td>
                      <td className="td-msg">{m.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {msgs && msgs.pages > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                >← Назад</button>
                <span className="page-info">Стр. {page} из {msgs.pages}</span>
                <button
                  className="page-btn"
                  disabled={page >= msgs.pages}
                  onClick={() => handlePageChange(page + 1)}
                >Вперёд →</button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
