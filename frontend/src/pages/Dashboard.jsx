import React from 'react';
import { Link } from 'react-router-dom';

function Dashboard() {
  return (
    <div>
      <h1>🧭 OpsKit</h1>
      <nav>
        <Link to="/notice">📝 공지 작성</Link>
        <Link to="/calendar">📅 일정 관리</Link>
        <Link to="/stats">📊 통계</Link>
      </nav>
    </div>
  );
}

export default Dashboard;
