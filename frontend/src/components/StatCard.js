import React from 'react';
import './StatCard.css';

function StatCard({ title, value, subtext, icon, color }) {
  return (
    <div className="stat-card" style={{ borderTopColor: color }}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <p className="stat-title">{title}</p>
        <p className="stat-value">{value}</p>
        <p className="stat-subtext">{subtext}</p>
      </div>
    </div>
  );
}

export default StatCard;
