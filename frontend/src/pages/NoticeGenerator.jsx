import React, { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';

// 외부 라이브러리(FullCalendar)를 사용하지 않고 간단히 캘린더 UI만 구현합니다.
const SimpleCalendarPlaceholder = () => {
  const today = new Date();
  const currentMonth = today.toLocaleString('default', {
    month: 'long',
    locale: 'ko-KR',
  });
  const currentYear = today.getFullYear();

  const getMonthDays = (year, month) => {
    const date = new Date(year, month - 1, 1);
    const days = [];
    let dayIndex = date.getDay(); // 0 (Sun) to 6 (Sat)

    // 이전 달의 빈 공간 채우기
    for (let i = 0; i < dayIndex; i++) {
      days.push({ day: '', isCurrentMonth: false });
    }

    // 현재 달의 날짜 채우기
    while (date.getMonth() === month - 1) {
      days.push({
        day: date.getDate(),
        isCurrentMonth: true,
        isToday: date.toDateString() === new Date().toDateString(),
      });
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const daysInMonth = getMonthDays(currentYear, today.getMonth() + 1);

  return (
    <div
      style={{
        flexGrow: 1,
        backgroundColor: '#fff',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
      }}
    >
      <h3
        style={{
          fontSize: '20px',
          fontWeight: '700',
          marginBottom: '20px',
          color: '#212121',
        }}
      >
        {currentYear}년 {currentMonth} 일정
      </h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '10px',
        }}
      >
        {['일', '월', '화', '수', '목', '금', '토'].map((day) => (
          <div
            key={day}
            style={{
              fontWeight: '600',
              color: day === '일' ? 'red' : '#6d5ef8',
              textAlign: 'center',
              paddingBottom: '10px',
            }}
          >
            {day}
          </div>
        ))}
        {daysInMonth.map((item, index) => (
          <div
            key={index}
            style={{
              padding: '15px 5px',
              textAlign: 'center',
              borderRadius: '8px',
              backgroundColor: item.isToday
                ? '#6d5ef8'
                : item.isCurrentMonth
                ? '#f9f9f9'
                : 'transparent',
              color: item.isToday
                ? 'white'
                : item.isCurrentMonth
                ? '#212121'
                : '#b0b0b0',
              fontWeight: item.isToday ? '700' : '500',
              cursor: item.isCurrentMonth ? 'pointer' : 'default',
              transition: 'all 0.1s',
            }}
          >
            {item.day}
          </div>
        ))}
      </div>
    </div>
  );
};

const COMPLETION_PANEL_WIDTH = '320px';
const BORDER_COLOR = '#eee6e6';
const MUTED_COLOR = '#8b8b8b';
const TEXT_COLOR = '#212121';
const PRIMARY_COLOR = '#6d5ef8';
const LIGHT_HOVER_BG = 'rgba(109, 94, 248, 0.08)';

const styles = {
  container: {
    display: 'flex',
    backgroundColor: '#fbf8f7',
    minHeight: '100vh',
    fontFamily:
      'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
    color: TEXT_COLOR,
  },
  sidebar: {
    width: '180px',
    background:
      'linear-gradient(160deg, #f5f3ff 0%, #ffffff 30%, #e8e6ff 100%)',
    borderRight: `1px solid ${BORDER_COLOR}`,
    padding: '40px 16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '24px',
    boxShadow: 'inset -2px 0 6px rgba(109, 94, 248, 0.06)',
    transition: 'all 0.3s ease',
    minHeight: '100vh',
  },
  logo: {
    width: '72px',
    height: '72px',
    background: 'linear-gradient(135deg, #6d5ef8, #857aff)',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    color: '#fff',
    boxShadow: '0 4px 10px rgba(109, 94, 248, 0.25)',
    fontSize: '20px',
    marginBottom: '10px',
  },
  navItem: {
    width: '100%',
    textAlign: 'left',
    padding: '10px 12px',
    borderRadius: '12px',
    color: MUTED_COLOR,
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  activeNavItem: {
    background:
      'linear-gradient(90deg, rgba(109,94,248,0.15), rgba(109,94,248,0.05))',
    color: PRIMARY_COLOR,
    fontWeight: '600',
    borderLeft: `4px solid ${PRIMARY_COLOR}`,
    paddingLeft: '16px',
    borderRadius: '12px',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    width: '100%',
  },
  mainContent: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '28px',
    position: 'relative',
    gap: '18px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    alignSelf: 'flex-start',
  },
  title: {
    color: TEXT_COLOR,
    fontFamily: 'Inter',
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: '150%',
    letterSpacing: '-0.72px',
  },
  mainPanel: {
    display: 'flex',
    gap: '18px',
    alignItems: 'stretch',
  },
  taskPanel: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 6px 18px rgba(30,30,30,0.06)',
    border: `1px solid ${BORDER_COLOR}`,
    minHeight: '650px',
  },
  searchBarContainer: {
    position: 'relative',
    marginBottom: '30px',
    backgroundColor: 'white',
    border: `1px solid ${BORDER_COLOR}`,
    borderRadius: '10px',
    padding: '0 12px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    minWidth: '240px',
  },
  searchBarInput: {
    border: 'none',
    outline: 'none',
    flexGrow: 1,
    fontSize: '15px',
    color: TEXT_COLOR,
    backgroundColor: 'transparent',
  },
  completionPanel: {
    width: COMPLETION_PANEL_WIDTH,
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 6px 18px rgba(30,30,30,0.06)',
    border: `1px solid ${BORDER_COLOR}`,
    position: 'fixed',
    right: '28px',
    top: '28px',
    height: 'calc(100vh - 56px)',
    overflowY: 'auto',
    zIndex: 100,
  },
  inputField: {
    width: '100%',
    padding: '14px 16px',
    border: `1px solid ${BORDER_COLOR}`,
    borderRadius: '12px',
    fontSize: '15px',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  },
  dateButton: {
    width: '40px',
    height: '40px',
    minWidth: '40px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '14px',
    cursor: 'pointer',
    borderRadius: '10px',
    border: `1px solid ${BORDER_COLOR}`,
    fontWeight: '600',
    transition: 'all 0.1s ease',
    userSelect: 'none',
  },
  primaryButton: {
    background: PRIMARY_COLOR,
    color: '#fff',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    boxShadow: '0 4px 12px rgba(109,94,248,0.3)',
    transition: 'background-color 0.2s',
  },
};

const NoticePage = () => {
  const [activeSubTab, setActiveSubTab] = useState('공지');
  const subTabs = ['회의', '모집', '행사', '공지', '변경', '사과문'];

  // ✅ 입력 필드 상태 관리
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    summary: '',
    event: '',
    deadline: '',
  });

  // ✅ 생성된 공지문 상태
  const [generatedNotices, setGeneratedNotices] = useState([]);
  const [selectedNotice, setSelectedNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // ✅ 입력 필드 변경 핸들러
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // ✅ 공지문 생성 API 호출
  const handleGenerateNotice = async () => {
    setIsLoading(true);
    setError('');

    try {
      console.log('📤 API 요청 시작:', {
        title: formData.title,
        category: activeSubTab,
        deadline: formData.deadline,
      });

      const response = await axios.post('http://localhost:8000/api/notice/generate', {
        title: formData.title || '제목 없음',
        date: formData.deadline || new Date().toISOString(),
        location: formData.location || '장소 미정',
        summary: formData.summary || '',
        category: activeSubTab,
        tags: [activeSubTab],
        count: 4,
      });

      console.log('📥 API 응답:', response.data);

      // 응답 검증
      if (!response.data) {
        throw new Error('서버 응답이 비어있습니다.');
      }

      if (!response.data.options) {
        console.error('❌ options 필드 없음:', response.data);
        throw new Error('응답에 options 필드가 없습니다.');
      }

      if (!Array.isArray(response.data.options)) {
        console.error('❌ options가 배열이 아님:', typeof response.data.options);
        throw new Error('options가 배열 형식이 아닙니다.');
      }

      if (response.data.options.length === 0) {
        throw new Error('생성된 공지문이 없습니다.');
      }

      console.log(`✅ 공지문 ${response.data.options.length}개 받음`);
      setGeneratedNotices(response.data.options);
      setSelectedNotice(response.data.options[0]);

    } catch (err) {
      console.error('❌ 공지문 생성 오류:', err);
      
      let errorMessage = '서버 연결에 실패했습니다.';
      
      if (err.response) {
        // 서버가 응답을 보냈지만 에러 상태코드
        errorMessage = err.response.data?.detail || err.response.data?.error || errorMessage;
        console.error('서버 에러 응답:', err.response.data);
      } else if (err.request) {
        // 요청은 보냈지만 응답이 없음
        errorMessage = '서버 응답이 없습니다. 백엔드가 실행 중인지 확인하세요.';
      } else {
        // 요청 설정 중 에러
        errorMessage = err.message || errorMessage;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const renderTaskPanel = () => (
    <div style={styles.taskPanel}>
      <div style={styles.searchBarContainer}>
        <input
          type="text"
          placeholder="Search Task"
          style={styles.searchBarInput}
        />
        <span style={{ color: MUTED_COLOR, fontSize: '18px' }}>🔍</span>
      </div>
      <h2 style={{ fontSize: '20px', marginBottom: '25px', fontWeight: '700' }}>
        공지글 작성
      </h2>
      <div
        style={{
          display: 'flex',
          gap: '20px',
          marginBottom: '30px',
          fontSize: '14px',
        }}
      >
        {subTabs.map((item) => (
          <label
            key={item}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={item === activeSubTab}
              onChange={() => setActiveSubTab(item)}
              style={{ accentColor: PRIMARY_COLOR }}
            />
            {item}
          </label>
        ))}
      </div>

      {/* ✅ 입력 필드들 */}
      { [
        { label: '이름', field: 'title' },
        { label: '장소', field: 'location' },
        { label: '요약', field: 'summary' },
        { label: '행사', field: 'event' },
        { label: '마감일', field: 'deadline', type: 'datetime-local' },
      ].map(({ label, field, type = 'text' }) => (
        <div key={field} style={{ marginBottom: '20px' }}>
          <div
            style={{
              fontSize: '14px',
              color: MUTED_COLOR,
              marginBottom: '8px',
              fontWeight: '600',
            }}
          >
            {label}
          </div>
          <input
            type={type}
            value={formData[field]}
            onChange={(e) => handleInputChange(field, e.target.value)}
            style={styles.inputField}
          />
        </div>
      ))}

      {/* ✅ 에러 메시지 */}
      {error && (
        <div
          style={{
            color: 'red',
            fontSize: '14px',
            marginBottom: '10px',
            padding: '10px',
            backgroundColor: '#ffe6e6',
            borderRadius: '8px',
          }}
        >
          {error}
        </div>
      )}

      {/* ✅ 생성 버튼 */}
      <button
        style={{
          ...styles.primaryButton,
          alignSelf: 'flex-start',
          opacity: isLoading ? 0.6 : 1,
          cursor: isLoading ? 'not-allowed' : 'pointer',
        }}
        onClick={handleGenerateNotice}
        disabled={isLoading}
        onMouseOver={(e) => !isLoading && (e.currentTarget.style.backgroundColor = '#857aff')}
        onMouseOut={(e) => !isLoading && (e.currentTarget.style.backgroundColor = PRIMARY_COLOR)}
      >
        {isLoading ? '생성 중...' : '공지글 작성하기'}
      </button>
    </div>
  );

  const renderCompletionPanel = () => (
    <div style={styles.completionPanel}>
      <h2 style={{ fontSize: '20px', marginBottom: '20px', fontWeight: '700' }}>
        {generatedNotices.length > 0 ? '공지글 작성 완료!' : '공지글 미리보기'}
      </h2>
      <div
        style={{
          border: `1px solid ${BORDER_COLOR}`,
          padding: '20px',
          borderRadius: '8px',
          backgroundColor: '#f9f9f9',
          height: 'calc(100% - 70px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* ✅ 생성된 공지문 선택 드롭다운 */}
        {generatedNotices.length > 0 && (
          <div style={{ marginBottom: '15px' }}>
            <select
              style={{
                ...styles.inputField,
                padding: '10px',
                fontSize: '14px',
              }}
              value={selectedNotice}
              onChange={(e) => setSelectedNotice(e.target.value)}
            >
              {generatedNotices.map((notice, idx) => (
                <option key={idx} value={notice}>
                  버전 {idx + 1}
                </option>
              ))}
            </select>
          </div>
        )}

        <div style={{ flexGrow: 1, overflowY: 'auto' }}>
          <div
            style={{
              fontWeight: 'bold',
              fontSize: '16px',
              marginBottom: '15px',
              color: TEXT_COLOR,
            }}
          >
            {formData.title || '[제목을 입력하세요]'}
          </div>
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.7',
              color: '#333',
              whiteSpace: 'pre-wrap',
            }}
          >
            {selectedNotice || '공지문을 생성하면 여기에 표시됩니다.'}
          </div>
        </div>

        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          <button
            style={{
              ...styles.primaryButton,
              backgroundColor: generatedNotices.length > 0 ? '#1b5e20' : '#ccc',
              boxShadow: generatedNotices.length > 0 ? '0 4px 12px rgba(27, 94, 32, 0.4)' : 'none',
              cursor: generatedNotices.length > 0 ? 'pointer' : 'not-allowed',
            }}
            disabled={generatedNotices.length === 0}
            onMouseOver={(e) =>
              generatedNotices.length > 0 && (e.currentTarget.style.backgroundColor = '#2e7d32')
            }
            onMouseOut={(e) =>
              generatedNotices.length > 0 && (e.currentTarget.style.backgroundColor = '#1b5e20')
            }
          >
            게시하기
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div style={styles.mainPanel}>{renderTaskPanel()}</div>
      {renderCompletionPanel()}
    </>
  );
};

const CalendarPage = () => (
  <div style={styles.mainPanel}>
    <SimpleCalendarPlaceholder />
  </div>
);

const OtherPage = ({ title }) => <div style={styles.mainPanel}></div>;

// --- 레이아웃 컴포넌트 (Router 인식 및 사이드바) ----------------------------

function NoticeGenerator() {
  const location = useLocation();

  const [selectedDayDate, setSelectedDayDate] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState(null);

  // 👈 navItems 배열에 경로(path)를 포함시킵니다.
  const navItems = [
    { label: 'Overview', path: '/' },
    { label: 'Task', path: '/task' },
    { label: 'Notice', path: '/notice' },
    { label: 'Calendar', path: '/calendar' },
    { label: 'Stats', path: '/stats' },
  ];

  const today = new Date();
  const todayDay = today.getDay();
  const diffToMonday = todayDay === 0 ? -6 : 1 - todayDay;
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() + diffToMonday);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const dayLabels = ['일', '월', '화', '수', '목', '금', '토'];

    return {
      label: dayLabels[d.getDay()],
      date: d.getDate().toString(),
      fullDate: d,
      isToday: d.toDateString() === today.toDateString(),
    };
  });

  const getDateStyle = (dateItem) => {
    const isSelected =
      dateItem.fullDate.toDateString() === selectedDayDate.toDateString();
    const isToday = dateItem.isToday;
    const isHovered = dateItem.date === hoveredDate && !isSelected;
    const baseColor = isHovered ? 'rgba(109, 94, 248, 0.1)' : '#fbf8f7';
    const textColor = isSelected || isToday ? 'white' : TEXT_COLOR;
    const boxBg = isSelected || isToday ? PRIMARY_COLOR : baseColor;
    const shadow =
      isSelected || isToday ? '0 3px 8px rgba(109, 94, 248, 0.3)' : 'none';

    return {
      ...styles.dateButton,
      backgroundColor: boxBg,
      color: textColor,
      fontWeight: isSelected || isToday ? '600' : '500',
      border: isSelected || isToday ? 'none' : `1px solid ${BORDER_COLOR}`,
      boxShadow: shadow,
      transform:
        dateItem.date === hoveredDate && !isSelected
          ? 'translateY(-2px)'
          : 'none',
    };
  };

  const getCurrentNavLabel = () => {
    const currentPath =
      location.pathname === '/' ? '/' : location.pathname.replace(/\/$/, '');
    const activeItem = navItems.find((item) => item.path === currentPath);
    return activeItem ? activeItem.label : 'Dashboard';
  };

  const renderHeader = () => {
    const currentNavLabel = getCurrentNavLabel();
    const currentMonth = weekDays[0].fullDate.getMonth();
    const currentYear = weekDays[0].fullDate.getFullYear();
    const monthName = currentMonth + 1;

    const mainTitle = currentNavLabel === 'Notice' ? '' : currentNavLabel;
    const subTitle =
      currentNavLabel === 'Notice'
        ? ''
        : `환영합니다, ${currentNavLabel} 페이지입니다.`;

    return (
      <div style={styles.header}>
        <div style={styles.titleContainer}>
          <div style={styles.title}>
            {mainTitle}
            <br />
            <span
              style={{
                fontSize: '16px',
                fontWeight: 'normal',
                color: MUTED_COLOR,
              }}
            >
              {subTitle}
            </span>
          </div>
        </div>
        {/* 우측 상단 유저 아이콘 및 달력 UI */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
          <span
            style={{ color: MUTED_COLOR, cursor: 'pointer', fontSize: '20px' }}
          ></span>

          {/* 달력 UI - 미니 캘린더 디자인 반영 */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            {/* 월/년도 헤더 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                color: PRIMARY_COLOR,
                fontSize: '15px',
                fontWeight: '700',
              }}
            >
              <span style={{ cursor: 'pointer', padding: '5px' }}>{'<'}</span>
              <span>
                {monthName}월 {currentYear}
              </span>
              <span style={{ cursor: 'pointer', padding: '5px' }}>{'>'}</span>
            </div>
            {/* 날짜 그리드 (요일 및 날짜) */}
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                  color: MUTED_COLOR,
                  fontSize: '12px',
                  fontWeight: '600',
                }}
              >
                {weekDays.map((item, index) => (
                  <div
                    key={'day' + index}
                    style={{ width: '40px', textAlign: 'center' }}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
              {/* 날짜 버튼 */}
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  justifyContent: 'center',
                }}
              >
                {weekDays.map((item) => (
                  <div
                    key={item.date}
                    style={getDateStyle(item)}
                    onClick={() => setSelectedDayDate(item.fullDate)}
                    onMouseEnter={() => setHoveredDate(item.date)}
                    onMouseLeave={() => setHoveredDate(null)}
                  >
                    {item.date}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const isNoticePage = location.pathname === '/notice';

  return (
    <div style={styles.container}>
      {/* 1. 사이드바 (Sidebar) */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>Ops</div>
        <div style={styles.nav}>
          {navItems.map((item) => {
            // Overview 경로는 '/'이고, 나머지 경로는 '/path' 형태입니다.
            const currentPath =
              location.pathname === '/'
                ? '/'
                : location.pathname.replace(/\/$/, '');
            const isActive = currentPath === item.path;

            return (
              <Link
                key={item.path}
                to={item.path} // 👈 Link 컴포넌트로 변경
                style={{
                  ...styles.navItem,
                  // 👈 location.pathname을 기준으로 활성 스타일 적용
                  ...(isActive && styles.activeNavItem),
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = LIGHT_HOVER_BG;
                    e.currentTarget.style.color = PRIMARY_COLOR;
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = MUTED_COLOR;
                    e.currentTarget.style.transform = 'translateX(0)';
                  }
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* 2. 메인 콘텐츠 영역 */}
      <div
        style={{
          ...styles.mainContent,
          paddingRight: isNoticePage
            ? `calc(${COMPLETION_PANEL_WIDTH} + 50px)`
            : '28px',
        }}
      >
        {renderHeader()}

        <Routes>
          <Route path="/" element={<OtherPage title="Overview" />} />
          <Route path="/task" element={<OtherPage title="Task" />} />
          <Route path="/notice" element={<NoticePage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/stats" element={<OtherPage title="Stats" />} />
        </Routes>

        {isNoticePage && <NoticePage />}
      </div>
    </div>
  );
}

export default NoticeGenerator;
