import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import allLocales from '@fullcalendar/core/locales-all';

// --- 2. 컴포넌트 스타일 정의 ---
const styles = {
  container: {
    padding: '30px',
    background: '#f5f5f5',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
  },
  header: { marginBottom: 16, fontSize: 24, fontWeight: 'bold' },
  calendarBox: {
    background: '#fff',
    borderRadius: 12,
    padding: 16,
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
};

const LS_KEY = 'ops_calendar_events_v1';

/**
 * 기능정의서와 데이터 정의를 기반으로 구현된 단일 캘린더 웹 컴포넌트
 * @returns {JSX.Element}
 */
function CalendarView() {
  const [events, setEvents] = useState([]);
  const calendarRef = useRef(null);

  // localStorage helpers
  const loadLocal = () => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };

  const saveLocal = (list) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(list));
    } catch {}
  };

  // 초기 로드
  useEffect(() => {
    setEvents(loadLocal());
  }, []);

  // ID 생성
  const genId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  // FullCalendar 옵션
  const calendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    locales: allLocales,
    locale: 'ko',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay',
    },
    selectable: true,
    editable: true,
    events,
    select: (info) => {
      const title = window.prompt('이벤트 제목을 입력하세요:');
      if (!title || !title.trim()) return;
      const ev = {
        id: genId(),
        title: title.trim(),
        start: info.startStr,
        end: info.endStr,
        allDay: info.allDay,
      };
      setEvents((prev) => {
        const next = prev.concat(ev);
        saveLocal(next);
        return next;
      });
    },
    eventClick: (clickInfo) => {
      if (!window.confirm(`"${clickInfo.event.title}" 삭제하시겠습니까?`))
        return;
      const id = clickInfo.event.id;
      setEvents((prev) => {
        const next = prev.filter((e) => e.id !== id);
        saveLocal(next);
        return next;
      });
      clickInfo.event.remove();
    },
    eventChange: (changeInfo) => {
      const e = changeInfo.event;
      setEvents((prev) => {
        const next = prev.map((ev) =>
          ev.id === e.id
            ? {
                ...ev,
                title: e.title,
                start: e.start,
                end: e.end,
                allDay: e.allDay,
              }
            : ev
        );
        saveLocal(next);
        return next;
      });
    },
  };

  return (
    <div className="dashboard-wrap">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo">Ops</div>
        </div>

        <nav className="nav">
          <Link to="/" className="nav-item">
            Overview
          </Link>
          <Link to="/task" className="nav-item">
            Task
          </Link>
          <Link to="/notice" className="nav-item">
            Notice
          </Link>
          <Link to="/calendar" className="nav-item active">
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
            <p className="greeting-sub">Manage your schedule today!</p>
          </div>
          <div className="header-right">
            <input className="search" placeholder="Search Task" />
            <div className="avatar">;;</div>
          </div>
        </header>

        <div style={styles.container}>
          <div style={styles.header}></div>
          <div style={styles.calendarBox}>
            <FullCalendar ref={calendarRef} {...calendarOptions} />
          </div>
        </div>

        <footer className="content-footer">
          <span>© {new Date().getFullYear()} OpsKit</span>
        </footer>
      </div>
    </div>
  );
}

export default CalendarView;
