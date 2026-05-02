import React from 'react';
import { NavLink } from 'react-router-dom';

// Declarative nav config — add new modules here
const NAV_ITEMS = [
  { path: '/activity', label: 'Активность', icon: '📊' },
  // Future modules:
  // { path: '/top-chatters', label: 'Топ чаттеры', icon: '🏆' },
  // { path: '/channel-stats', label: 'Статистика канала', icon: '📺' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">🎮</span>
        <span className="logo-text">TwitchAnalytics</span>
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              'nav-item' + (isActive ? ' nav-item--active' : '')
            }
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="version-badge">v1.0</span>
      </div>
    </aside>
  );
}
