import React, { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import allLocales from '@fullcalendar/core/locales-all';

// FullCalendar CSS
import '@fullcalendar/daygrid/index.css';
import '@fullcalendar/timegrid/index.css';

// --- 2. 컴포넌트 스타일 정의 ---
const styles = {
  container: {
    padding: '30px',
    backgroundColor: '#f5f5f5',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
  },
  calendarBox: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
  },
  header: {
    marginBottom: '20px',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
    borderBottom: '2px solid #ddd',
    paddingBottom: '10px',
  },
};

/**
 * 기능정의서와 데이터 정의를 기반으로 구현된 단일 캘린더 웹 컴포넌트
 * @returns {JSX.Element}
 */
function CalendarView() {
  const [events, setEvents] = useState([
    // 초기 예시 데이터
    // { id: 1, title: '예시 일정', start: '2025-01-01T10:00:00', end: '2025-01-01T11:00:00' }
  ]);

  const handleDateClick = (arg) => {
    // TODO: 모달 오픈 등으로 대체 가능
    const title = window.prompt(`"${arg.dateStr}" 일정 제목을 입력하세요`);
    if (title) {
      setEvents((prev) => prev.concat({ id: Date.now(), title, start: arg.date, allDay: arg.allDay }));
    }
  };

  const handleEventClick = (info) => {
    const ok = window.confirm(`"${info.event.title}" 일정을 삭제할까요?`);
    if (ok) {
      info.event.remove();
    }
  };

  const handleEventAdd = (addInfo) => {
    // TODO: 백엔드 POST /api/events 연동
    // addInfo.event.toPlainObject() 등으로 직렬화 가능
    // console.log('eventAdd', addInfo.event);
  };

  const handleEventChange = (changeInfo) => {
    // TODO: 백엔드 PUT /api/events/{id} 연동
    // console.log('eventChange', changeInfo.event);
  };

  const handleEventRemove = (removeInfo) => {
    // TODO: 백엔드 DELETE /api/events/{id} 연동
    // console.log('eventRemove', removeInfo.event);
  };

  return (
    <div>
      <h1>📅 일정 캘린더</h1>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locales={allLocales}
        locale="ko"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        }}
        selectable={true}
        editable={true}
        droppable={false}
        weekends={true}
        dayMaxEventRows={3}
        events={events}
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        eventAdd={handleEventAdd}
        eventChange={handleEventChange}
        eventRemove={handleEventRemove}
      />
    </div>
  );
}

export default CalendarView;
