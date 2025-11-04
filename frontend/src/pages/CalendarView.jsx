import React, { useState, useEffect, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import allLocales from '@fullcalendar/core/locales-all';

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
function CalendarWeb() {
  const [viewTitle, setViewTitle] = useState('Loading Calendar...');

  // 캘린더 상태 및 옵션 정의
  const calendarOptions = {
    // 기능 정의: 뷰 전환 및 한국어 지원
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth', // 기본 월간 뷰
    locale: 'ko', // 한국어 설정
    locales: allLocales,

    // 기능 정의: 툴바 구성 (월, 주, 오늘 버튼 포함)
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay',
    },

    // 기타 기능 정의
    editable: true, // 드래그 앤 드롭으로 이벤트 수정 가능
    selectable: true, // 날짜 범위 선택 가능

    // 날짜/시간 포맷: 기능 정의에 맞게 설정 필요 (예: 월요일 10시)
    eventTimeFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    },

    // 캘린더 타이틀 업데이트
    datesSet: (dateInfo) => {
      // FullCalendar의 datesSet을 이용해 현재 뷰 타이틀을 업데이트합니다.
      setViewTitle(dateInfo.view.title);
    },

    // 이벤트 클릭 핸들러 (상세 보기 기능)
    eventClick: (clickInfo) => {
      alert(
        `이벤트 상세: ${clickInfo.event.title} (${clickInfo.event.startStr})`
      );
      // 기능 정의: 이벤트 상세 모달을 띄우는 로직 구현 필요
    },

    // 날짜 선택 핸들러 (새 이벤트 생성 기능)
    select: (selectionInfo) => {
      let title = prompt('새로운 이벤트 제목을 입력하세요:');
      if (title) {
        // 기능 정의: API를 통해 새 이벤트를 저장하는 로직 구현 필요
        calendarRef.current.getApi().addEvent({
          title: title,
          start: selectionInfo.startStr,
          end: selectionInfo.endStr,
          allDay: selectionInfo.allDay,
          color: '#0056b3',
        });
      }
    },
  };

  const calendarRef = React.createRef();

  return (
    <div style={styles.container}>
      <div style={styles.header}>🗓️ 캘린더 </div>
      <div style={styles.calendarBox}>
        <FullCalendar ref={calendarRef} {...calendarOptions} />
      </div>
    </div>
  );
}

export default CalendarWeb;
