import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Dashboard.css';

function Dashboard() {
  const [activeTab, setActiveTab] = useState('Assigned');
  const [selectedDay, setSelectedDay] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [notices, setNotices] = useState([]);

  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleAssign = () => {
    if (!projectName.trim() || !description.trim() || !deadline.trim()) {
      alert('모든 항목을 입력해주세요.');
      return;
    }

    const newTask = {
      id: Date.now(),
      title: projectName,
      description,
      date: deadline,
      status: 'Approved',
    };
    setTasks([...tasks, newTask]);
    alert('작업이 승인 대기(Approved) 상태로 등록되었습니다 ✅');
    setProjectName('');
    setDescription('');
    setDeadline('');
  };

  const handleClear = () => {
    setProjectName('');
    setDescription('');
    setDeadline('');
  };

  const handleApprove = (taskId) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: 'Pending' } : task
      )
    );
    const approvedTask = tasks.find((t) => t.id === taskId);
    if (approvedTask) {
      setNotices((prev) => [
        {
          id: approvedTask.id,
          title: approvedTask.title,
          date: approvedTask.date,
        },
        ...prev,
      ]);
    }
    alert('승인 완료! 작업이 Pending 탭으로 이동했습니다.');
  };

  const handleReject = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    alert('작업이 거부되어 목록에서 제거되었습니다 ❌');
  };

  const filteredTasks = tasks.filter((task) => {
    switch (activeTab) {
      case 'Assigned':
        return false;
      case 'Approved':
        return task.status === 'Approved';
      case 'Pending':
        return task.status === 'Pending';
      case 'Completed':
        return task.status === 'Completed';
      default:
        return true;
    }
  });

  const today = new Date();
  const todayDay = today.getDay();
  const diffToMonday = todayDay === 0 ? -6 : 1 - todayDay;
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() + diffToMonday);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return {
      label: d.getDate(),
      fullDate: d,
      isToday: d.toDateString() === today.toDateString(),
    };
  });

  const handleDayClick = (d) => {
    setSelectedDay(d.label);
    const y = d.fullDate.getFullYear();
    const m = (d.fullDate.getMonth() + 1).toString().padStart(2, '0');
    const day = d.fullDate.getDate().toString().padStart(2, '0');
    alert(`${y}/${m}/${day} 일정 페이지로 이동합니다.`);
  };

  return (
    <div className="dashboard-wrap">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo">Ops</div>
        </div>

        <nav className="nav">
          <Link to="/" className="nav-item active">
            Overview
          </Link>
          <Link to="/task" className="nav-item">
            Task
          </Link>
          <Link to="/notice" className="nav-item">
            Notice
          </Link>
          <Link to="/calendar" className="nav-item">
            Calendar
          </Link>
          <Link to="/stats" className="nav-item">
            Stats
          </Link>
        </nav>
      </aside>

      <div className="content-area">
        <header className="content-header">
          <div>
            <h2 className="greeting">SemiColon;</h2>
            <p className="greeting-sub">Let's finish your task today!</p>
          </div>
          <div className="header-right">
            <input className="search" placeholder="Search Task" />
            <div className="avatar">;;</div>
          </div>
        </header>

        <div className="main-grid">
          <main className="main-col">
            <div className="card tabs-card">
              <div className="tabs">
                {['Assigned', 'Approved', 'Pending', 'Completed'].map((tab) => (
                  <button
                    key={tab}
                    className={`tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'Assigned' ? (
                <div className="form-section">
                  <label className="label">작업 이름을 작성해주세요.</label>

                  <label className="input-label">Project Name</label>
                  <input
                    className="input"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                  />

                  <label className="input-label">Description</label>
                  <textarea
                    className="textarea"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />

                  <label className="input-label">Project Deadline</label>
                  <input
                    className="input"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />

                  <div className="actions">
                    <button className="btn primary" onClick={handleAssign}>
                      Assign Task
                    </button>
                    <button className="btn ghost" onClick={handleClear}>
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <div className="task-section">
                  {filteredTasks.length > 0 ? (
                    filteredTasks.map((task) => (
                      <div key={task.id} className="task-box">
                        <div className="task-box-header">
                          <h4>{task.title}</h4>
                        </div>
                        <p className="task-desc">{task.description}</p>
                        <p className="task-date">📅 {task.date}</p>

                        {activeTab === 'Approved' && (
                          <div className="approve-actions">
                            <button
                              className="btn approve-btn"
                              onClick={() => handleApprove(task.id)}
                            >
                              승인하기
                            </button>
                            <button
                              className="btn reject-btn"
                              onClick={() => handleReject(task.id)}
                            >
                              거부하기
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="empty">등록된 작업이 없습니다.</p>
                  )}
                </div>
              )}
            </div>

            <div className="card notices-card">
              <h3>최근 공지</h3>
              {notices.length > 0 ? (
                <div className="notice-boxes">
                  {notices.map((n) => (
                    <div key={n.id} className="notice-item-box">
                      <strong>{n.title}</strong>
                      <p>📅 {n.date}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty">등록된 공지사항이 없습니다.</p>
              )}
            </div>
          </main>

          <aside className="side-col">
            <div className="card calendar-card">
              <div className="calendar-header">
                <strong>
                  {today.toLocaleString('default', { month: 'long' })}{' '}
                  {today.getFullYear()}
                </strong>
              </div>
              <div className="calendar-week">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((h) => (
                  <div key={h} className="day-header">
                    {h}
                  </div>
                ))}
                {weekDays.map((d) => (
                  <button
                    key={d.label}
                    className={`day 
                      ${d.isToday ? 'today' : ''} 
                      ${selectedDay === d.label ? 'selected' : ''}`}
                    onClick={() => handleDayClick(d)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="card upload-card">
              <div className="upload-illustration">☁️</div>
              <p className="upload-title">CSV 파일을 업로드 해주세요</p>
              <p className="upload-sub">
                CSV 파일을 업로드 하면, 자동으로 통계가 진행됩니다!
              </p>
              <button
                className="btn upload-btn"
                onClick={() => alert('파일 업로드 기능 준비 중입니다!')}
              >
                Drag&drop or Upload
              </button>
            </div>
          </aside>
        </div>

        <footer className="content-footer">
          <span>© {new Date().getFullYear()} OpsKit</span>
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;

// NOTE: Prisma 적용은 캘린더/백엔드 이벤트 CRUD에만 영향. 이 파일은 변경 없음.
