import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import allLocales from '@fullcalendar/core/locales-all';
import { useGoogleLogin } from '@react-oauth/google';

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
  const [accessToken, setAccessToken] = useState(null);
  const gSignedIn = !!accessToken;
  const calendarRef = useRef(null);

  // 기존 로컬 저장 로직은 유지하되, Google 로그인 시엔 Google 데이터를 우선 사용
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

  // 초기에는 로컬 이벤트 로드
  useEffect(() => {
    setEvents(loadLocal());
  }, []);

  // @react-oauth/google 훅으로 로그인(implicit) 처리
  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setAccessToken(tokenResponse.access_token);
      fetchGoogleEvents(tokenResponse.access_token);
    },
    onError: (err) => {
      console.error('google login error', err);
      alert('Google 로그인 오류: ' + (err?.error || JSON.stringify(err)));
    },
    scope: 'https://www.googleapis.com/auth/calendar.events',
    flow: 'implicit',
  });

  const handleSignIn = () => login();
  const handleSignOut = () => {
    setAccessToken(null);
    setEvents(loadLocal());
  };

  // Google <-> FullCalendar 변환 헬퍼
  const gToEvent = (g) => ({
    id: g.id,
    title: g.summary || '(제목 없음)',
    start: g.start?.dateTime || g.start?.date,
    end: g.end?.dateTime || g.end?.date,
    allDay: !!g.start?.date, // date가 있으면 allDay
  });

  // Google에서 이벤트 목록 불러오기
  const fetchGoogleEvents = async (token = accessToken) => {
    try {
      if (!token) {
        setEvents(loadLocal());
        return;
      }
      const now = new Date();
      const q = new URLSearchParams({
        timeMin: new Date(now.getFullYear() - 1, 0, 1).toISOString(),
        timeMax: new Date(now.getFullYear() + 1, 11, 31).toISOString(),
        singleEvents: 'true',
        orderBy: 'startTime',
        showDeleted: 'false',
      });
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?${q.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw await res.json();
      const data = await res.json();
      const items = data.items || [];
      const mapped = items.map(gToEvent);
      setEvents(mapped);
      saveLocal(mapped);
    } catch (err) {
      console.error('fetchGoogleEvents', err);
      alert('Google 이벤트 불러오기 오류: ' + JSON.stringify(err));
      setEvents(loadLocal());
    }
  };

  // Google에 이벤트 생성
  const createGoogleEvent = async (ev) => {
    try {
      if (!accessToken) throw new Error('no access token');
      const body = {
        summary: ev.title,
        start: ev.allDay
          ? { date: ev.start }
          : { dateTime: new Date(ev.start).toISOString() },
        end: ev.allDay
          ? { date: ev.end || ev.start }
          : { dateTime: new Date(ev.end || ev.start).toISOString() },
      };
      const res = await fetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        }
      );
      if (!res.ok) throw await res.json();
      return await res.json();
    } catch (err) {
      console.error('createGoogleEvent', err);
      throw err;
    }
  };

  // Google 이벤트 업데이트
  const updateGoogleEvent = async (ev) => {
    try {
      if (!accessToken) throw new Error('no access token');
      const body = {
        summary: ev.title,
        start: ev.allDay
          ? { date: ev.start }
          : { dateTime: new Date(ev.start).toISOString() },
        end: ev.allDay
          ? { date: ev.end || ev.start }
          : { dateTime: new Date(ev.end || ev.start).toISOString() },
      };
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(
          ev.id
        )}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        }
      );
      if (!res.ok) throw await res.json();
      return await res.json();
    } catch (err) {
      console.error('updateGoogleEvent', err);
      throw err;
    }
  };

  // Google 이벤트 삭제
  const deleteGoogleEvent = async (id) => {
    try {
      if (!accessToken) throw new Error('no access token');
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(
          id
        )}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!res.ok) throw await res.json();
    } catch (err) {
      console.error('deleteGoogleEvent', err);
      throw err;
    }
  };

  // ID 생성: Google 이벤트는 서버에서 ID를 주지만 로컬 생성시 사용
  const genId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  // FullCalendar 옵션: Google 연동된 행동으로 변경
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
    select: async (info) => {
      const title = window.prompt('이벤트 제목을 입력하세요:');
      if (!title || !title.trim()) return;
      const ev = {
        id: genId(),
        title: title.trim(),
        start: info.startStr,
        end: info.endStr,
        allDay: info.allDay,
      };
      if (gSignedIn) {
        try {
          const g = await createGoogleEvent(ev);
          const mapped = gToEvent(g);
          setEvents((prev) => {
            const next = prev.concat(mapped);
            saveLocal(next);
            return next;
          });
        } catch {
          // 실패 시 로컬에만 저장
          setEvents((prev) => {
            const next = prev.concat(ev);
            saveLocal(next);
            return next;
          });
        }
      } else {
        setEvents((prev) => {
          const next = prev.concat(ev);
          saveLocal(next);
          return next;
        });
      }
    },
    eventClick: async (clickInfo) => {
      if (!window.confirm(`"${clickInfo.event.title}" 삭제하시겠습니까?`))
        return;
      const id = clickInfo.event.id;
      if (gSignedIn) {
        try {
          await deleteGoogleEvent(id);
        } catch {
          // 실패해도 로컬에서 제거
        }
      }
      setEvents((prev) => {
        const next = prev.filter((e) => e.id !== id);
        saveLocal(next);
        return next;
      });
      clickInfo.event.remove();
    },
    eventChange: async (changeInfo) => {
      const e = changeInfo.event;
      const updated = {
        id: e.id,
        title: e.title,
        start: e.start ? e.start.toISOString() : null,
        end: e.end ? e.end.toISOString() : null,
        allDay: e.allDay,
      };
      if (gSignedIn) {
        try {
          await updateGoogleEvent(updated);
        } catch {
          // 실패 시 로컬로만 업데이트
        }
      }
      setEvents((prev) => {
        const next = prev.map((ev) =>
          ev.id === e.id
            ? {
                ...ev,
                title: e.title,
                start: updated.start,
                end: updated.end,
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
            <div style={{ marginLeft: 12 }}>
              {gSignedIn ? (
                <button onClick={handleSignOut}>Sign out Google</button>
              ) : (
                <button onClick={handleSignIn}>Sign in Google</button>
              )}
            </div>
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
