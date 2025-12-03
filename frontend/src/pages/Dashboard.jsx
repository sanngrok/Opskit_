import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Dashboard.css';
// 1. 로고 이미지 불러오기
import SemicolonLogo from '../static/logo.png';

const LS_KEY = 'ops_calendar_events_v1';

function Dashboard() {
  const [activeTab, setActiveTab] = useState('Assigned');
  
  // 캘린더 관련 상태
  const [tasks, setTasks] = useState([]);
  const [notices, setNotices] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  
  // 3. 선택된 날짜 초기값을 null로 변경 (아무것도 선택 안 된 상태)
  const [selectedDateStr, setSelectedDateStr] = useState(null);

  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  // 캘린더 데이터 로드
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        setCalendarEvents(JSON.parse(raw));
      }
    } catch (error) {
      console.error('Failed to load calendar events', error);
    }
  }, []);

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
    const approvedTask = tasks.find((t) => t.id === taskId);
    
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: 'Pending' } : task
      )
    );

    if (approvedTask) {
      setNotices((prev) => [
        {
          id: approvedTask.id,
          title: approvedTask.title,
          date: approvedTask.date,
        },
        ...prev,
      ]);

      const newEvent = {
        id: `${Date.now()}_auto`,
        title: approvedTask.title,
        start: approvedTask.date, 
        allDay: true
      };

      const updatedEvents = [...calendarEvents, newEvent];
      setCalendarEvents(updatedEvents);
      localStorage.setItem(LS_KEY, JSON.stringify(updatedEvents));
      
      alert('승인 완료! 작업이 Calendar와 Pending 탭에 등록되었습니다.');
    }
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

  // --- 월간 캘린더 로직 ---
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);

  // 2. 날짜 오류 수정을 위한 로컬 시간 포맷 함수
  const getLocalDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDaysInMonth = (year, month) => {
    const date = new Date(year, month, 1);
    const days = [];
    
    const firstDayIndex = date.getDay(); 
    
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ day: '', fullDate: null });
    }

    while (date.getMonth() === month) {
      // 2. 수정된 날짜 문자열 생성 방식 적용 (UTC 문제 해결)
      const dateString = getLocalDateString(date);
      
      days.push({
        day: date.getDate(),
        fullDate: new Date(date),
        dateString: dateString
      });
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const monthDays = getDaysInMonth(currentYear, currentMonth);

  const handleDayClick = (dayItem) => {
    if (!dayItem.fullDate) return;
    setSelectedDateStr(dayItem.dateString);
  };

  const hasEvent = (dateString) => {
    if (!dateString) return false;
    return calendarEvents.some(e => e.start === dateString);
  };

  const selectedDayEvents = calendarEvents.filter(
    (e) => e.start === selectedDateStr
  );

  return (
    <div className="dashboard-wrap">
      <aside className="sidebar">
        <div className="sidebar-top">
          {/* 1. 로고 이미지 적용 및 기존 배경 스타일 제거 */}
          <div className="logo" style={{ background: 'transparent', boxShadow: 'none' }}>
            <img 
              src={SemicolonLogo} 
              alt="OpsKit Logo" 
              style={{ width: '100%', height: '100%', objectFit: 'contain'}} 
            />
          </div>
        </div>

        <nav className="nav">
          <Link to="/" className="nav-item active">
            Overview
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

                  <label className="input-label">Project Deadline (YYYY-MM-DD)</label>
                  <input
                    className="input"
                    placeholder="2024-01-01"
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
              <h3>최근 공지 (승인된 작업)</h3>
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
                <span 
                  className="cal-nav-btn" 
                  onClick={() => setCurrentDate(new Date(currentYear, currentMonth - 1, 1))}
                >
                  &lt;
                </span>
                <strong>
                  {currentDate.toLocaleString('default', { month: 'long' })}{' '}
                  {currentYear}
                </strong>
                <span 
                  className="cal-nav-btn" 
                  onClick={() => setCurrentDate(new Date(currentYear, currentMonth + 1, 1))}
                >
                  &gt;
                </span>
              </div>
              
              <div className="calendar-month-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((h) => (
                  <div key={h} className="day-header">
                    {h}
                  </div>
                ))}
                {monthDays.map((d, i) => {
                  const isToday = d.fullDate && d.fullDate.toDateString() === today.toDateString();
                  const isEventDay = hasEvent(d.dateString);
                  // 3. 선택된 날짜가 null이면 하이라이트 하지 않음
                  const isSelected = selectedDateStr && d.dateString === selectedDateStr;
                  
                  return (
                    <button
                      key={i}
                      className={`day 
                        ${d.day === '' ? 'empty' : ''}
                        ${isToday ? 'today' : ''} 
                        ${isSelected ? 'selected' : ''}`}
                      onClick={() => d.day !== '' && handleDayClick(d)}
                    >
                      {d.day}
                      {isEventDay && <div className="event-dot"></div>}
                    </button>
                  );
                })}
              </div>

              {/* 하단 일정 표시 영역 */}
              <div className="calendar-footer">
                <h4 className="selected-date-title">
                  {selectedDateStr ? `${selectedDateStr} 일정` : '날짜를 선택해주세요'}
                </h4>
                <div className="daily-events-list">
                  {selectedDateStr && selectedDayEvents.length > 0 ? (
                    selectedDayEvents.map((ev, idx) => (
                      <div key={ev.id || idx} className="event-list-item">
                        <span className="event-time-dot">●</span>
                        <span className="event-title">{ev.title}</span>
                      </div>
                    ))
                  ) : (
                    <p className="no-events">
                      {selectedDateStr ? '등록된 일정이 없습니다.' : '일정을 확인하려면 날짜를 클릭하세요.'}
                    </p>
                  )}
                </div>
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
                onClick={() => document.getElementById("csvUploadTrigger").click()}
              >
                Drag&drop or Upload
              </button>
              <Link to="/stats" id="csvUploadTrigger" style={{display:'none'}}></Link>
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