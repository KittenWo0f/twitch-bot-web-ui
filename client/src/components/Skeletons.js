import React from 'react';

export function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-line short" />
      <div className="skeleton-line long" />
      <div className="skeleton-line medium" />
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="skeleton-chart">
      <div className="skeleton-chart-inner" />
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div className="skeleton-table">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="skeleton-row">
          <div className="skeleton-cell short" />
          <div className="skeleton-cell long" />
        </div>
      ))}
    </div>
  );
}
