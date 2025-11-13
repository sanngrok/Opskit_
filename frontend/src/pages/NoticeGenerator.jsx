import React, { useState } from 'react';

const COMPLETION_PANEL_WIDTH = '320px';
const BORDER_COLOR = '#eee6e6';
const MUTED_COLOR = '#8b8b8b';
const TEXT_COLOR = '#212121';

// 이미지 사이드바의 색상 및 스타일 변수
const PRIMARY_COLOR = '#6d5ef8';
const LIGHT_ACTIVE_BG = 'rgba(109, 94, 248, 0.15)';
const LIGHT_HOVER_BG = 'rgba(109, 94, 248, 0.08)';

const styles = {
  container: {
    display: 'flex',
    backgroundColor: '#fbf8f7',
    minHeight: '100vh',
    fontFamily: 'Inter, Arial, sans-serif',
    color: TEXT_COLOR,
  },

  // 1. 사이드바 스타일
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
  // 1.1. 로고 스타일
  logo: {
    width: '72px',
    height: '72px',
    background: 'linear-gradient(135deg, #6d5ef8, #857aff)',
    borderRadius: '16px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '20px',
    fontWeight: '700',
    color: '#fff',
    boxShadow: '0 4px 10px rgba(109, 94, 248, 0.25)',
    marginBottom: '24px',
  },
  // 1.2. 일반 메뉴 항목 스타일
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
  // 1.3. 활성 메뉴 항목 스타일
  activeNavItem: {
    background:
      'linear-gradient(90deg, rgba(109,94,248,0.15), rgba(109,94,248,0.05))',
    color: PRIMARY_COLOR,
    fontWeight: '600',
    borderLeft: `4px solid ${PRIMARY_COLOR}`,
    paddingLeft: '16px',
    borderRadius: '12px',
  },
  // 1.4. 호버 효과를 위한 인라인 스타일
  navItemHover: {
    backgroundColor: LIGHT_HOVER_BG,
    color: PRIMARY_COLOR,
    transform: 'translateX(4px)',
    borderRadius: '12px',
  },
  // 📢 메뉴 항목 리스트를 위한 스타일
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
    paddingRight: `calc(${COMPLETION_PANEL_WIDTH} + 50px)`,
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
  // 입력 필드 공통 스타일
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

// --- 🛠️ 컴포넌트 구현 ---
function CalendarView() {
  const [activeNav, setActiveNav] = useState('Notice');
  const [activeSubTab, setActiveSubTab] = useState(null);
  const [selectedDayDate, setSelectedDayDate] = useState(new Date());
  const [hoveredDate, setHoveredDate] = useState(null);

  const navItems = ['Overview', 'Task', 'Notice', 'Calendar', 'Stats'];
  const subTabs = ['회의', '모집', '행사', '공지', '변경', '사과문'];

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
      label: dayLabels[d.getDay()], // 요일 레이블 (일, 월, 화...)
      date: d.getDate().toString(), // 날짜 숫자 (1, 2, 3...)
      fullDate: d,
      isToday: d.toDateString() === today.toDateString(),
    };
  });

  const getDateStyle = (dateItem) => {
    const isSelected =
      dateItem.fullDate.toDateString() === selectedDayDate.toDateString();
    const isToday = dateItem.isToday;
    const isHovered = dateItem.date === hoveredDate && !isSelected;

    const baseColor = isHovered ? 'rgba(109, 94, 248, 0.1)' : '#fbf8f7'; // var(--soft) 배경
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

  const renderHeader = () => {
    // 📢 현재 주(Week)의 월과 년도를 표시 (시작 날짜 기준)
    const currentMonth = weekDays[0].fullDate.getMonth();
    const currentYear = weekDays[0].fullDate.getFullYear();
    const monthName = currentMonth + 1; // 0-based index이므로 +1

    return (
      <div style={styles.header}>
        <div style={styles.titleContainer}>
          <div style={styles.title}>
            작성자
            <br />
            <span
              style={{
                fontSize: '16px',
                fontWeight: 'normal',
                color: MUTED_COLOR,
              }}
            >
              공지글을 만들어보세요!
            </span>
          </div>
        </div>

        {/* 우측 상단 유저 아이콘 및 달력 UI */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
          <span
            style={{ color: MUTED_COLOR, cursor: 'pointer', fontSize: '20px' }}
          >
            🔔
          </span>
          <div
            style={{
              ...styles.dateButton,
              width: '40px',
              height: '40px',
              minWidth: '40px',
              borderRadius: '50%',
              backgroundColor: 'linear-gradient(135deg,#fff,#f6f3ff)',
              boxShadow: '0 6px 18px rgba(30,30,30,0.06)',
              border: 'none',
              fontSize: '16px',
            }}
          >
            U
          </div>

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
                color: PRIMARY_COLOR, // CSS .calendar-header color: var(--accent)
                fontSize: '15px',
                fontWeight: '700',
              }}
            >
              <span style={{ cursor: 'pointer', padding: '5px' }}>{'<'}</span>
              <span>
                {monthName}월 {currentYear}
              </span>{' '}
              {/* 📢 동적 월/년도 */}
              <span style={{ cursor: 'pointer', padding: '5px' }}>{'>'}</span>
            </div>

            {/* 날짜 그리드 (요일 및 날짜) */}
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}
            >
              {/* 요일 (일, 월, 화...) */}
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
                    {item.label} {/* 📢 동적 요일 */}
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
                {weekDays.map((item) => {
                  return (
                    <div
                      key={item.date}
                      style={getDateStyle(item)} // 📢 동적 스타일 적용
                      onClick={() => {
                        setSelectedDayDate(item.fullDate); // 📢 Date 객체로 업데이트
                        const y = item.fullDate.getFullYear();
                        const m = (item.fullDate.getMonth() + 1)
                          .toString()
                          .padStart(2, '0');
                        const day = item.fullDate
                          .getDate()
                          .toString()
                          .padStart(2, '0');
                        // 📢 alert() 대신 콘솔에 출력합니다.
                        console.log(
                          `${y}/${m}/${day} 일정 페이지로 이동합니다.`
                        );
                      }}
                      onMouseEnter={() => setHoveredDate(item.date)}
                      onMouseLeave={() => setHoveredDate(null)}
                    >
                      {item.date} {/* 📢 동적 날짜 */}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTaskPanel = () => (
    <div style={styles.taskPanel}>
      {/* 검색 바 */}
      <div style={styles.searchBarContainer}>
        <input
          type="text"
          placeholder="Search Task"
          style={styles.searchBarInput}
        />
        <span style={{ color: MUTED_COLOR, fontSize: '18px' }}>🔍</span>
      </div>

      {/* 공지글 작성 섹션 */}
      <h2 style={{ fontSize: '20px', marginBottom: '25px', fontWeight: '700' }}>
        공지글 작성
      </h2>

      {/* 서브 탭 (체크박스 스타일) */}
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

      {/* 입력 필드 그룹 */}
      {['이름', '장소', '요약', '행사', '마감일'].map((label) => (
        <div key={label} style={{ marginBottom: '20px' }}>
          <div
            style={{
              fontSize: '14px',
              color: MUTED_COLOR, // CSS의 .input-label color: var(--muted)
              marginBottom: '8px',
              fontWeight: '600',
            }}
          >
            {label}
          </div>
          <input type="text" style={styles.inputField} />
        </div>
      ))}

      {/* 작성 버튼 */}
      <button
        style={{
          ...styles.primaryButton,
          alignSelf: 'flex-start',
        }}
        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#857aff')}
        onMouseOut={(e) =>
          (e.currentTarget.style.backgroundColor = PRIMARY_COLOR)
        }
      >
        공지글 작성하기
      </button>
    </div>
  );

  const renderCompletionPanel = () => (
    <div style={styles.completionPanel}>
      <h2 style={{ fontSize: '20px', marginBottom: '20px', fontWeight: '700' }}>
        공지글 작성 완료!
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
        {/* 공지글 내용 영역 */}
        <div style={{ flexGrow: 1, overflowY: 'auto' }}>
          <div
            style={{
              fontWeight: 'bold',
              fontSize: '16px',
              marginBottom: '15px',
              color: TEXT_COLOR,
            }}
          >
            [Semicolon; 2025-1 Feedback 설문]
          </div>
          <p style={{ fontSize: '14px', lineHeight: '1.7', color: '#333' }}>
            안녕하세요
          </p>
          <div
            style={{
              fontSize: '14px',
              lineHeight: '1.6',
              marginTop: '20px',
              padding: '10px',
              backgroundColor: '#fff',
              borderLeft: `4px solid ${PRIMARY_COLOR}`,
              borderRadius: '4px',
              color: '#333',
            }}
          >
            📌 **설문 기간: 0000.00.00~0000.00.00**
            <br />
            📍 **링크: [설문 링크 삽입]**
          </div>
        </div>

        {/* 버튼 영역 */}
        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          <button
            style={{
              ...styles.primaryButton,
              backgroundColor: '#1b5e20',
              boxShadow: '0 4px 12px rgba(27, 94, 32, 0.4)',
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.backgroundColor = '#2e7d32')
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor = '#1b5e20')
            }
          >
            게시하기
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      {/* 1. 사이드바 (Sidebar) */}
      <div style={styles.sidebar}>
        {/* Ops 로고 버튼 */}
        <div style={styles.logo}>Ops</div>

        <div style={styles.nav}>
          {navItems.map((item) => (
            <div
              key={item}
              style={{
                ...styles.navItem,
                ...(item === activeNav && styles.activeNavItem),
              }}
              onClick={() => setActiveNav(item)}
              onMouseEnter={(e) => {
                if (item !== activeNav) {
                  e.currentTarget.style.backgroundColor = LIGHT_HOVER_BG;
                  e.currentTarget.style.color = PRIMARY_COLOR;
                  e.currentTarget.style.transform = 'translateX(4px)';
                }
              }}
              onMouseLeave={(e) => {
                if (item !== activeNav) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = MUTED_COLOR;
                  e.currentTarget.style.transform = 'translateX(0)';
                }
              }}
            >
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* 2. 메인 콘텐츠 영역 */}
      <div style={styles.mainContent}>
        {renderHeader()}

        {/* 3. 주요 패널 영역 (좌측: 공지 작성) */}
        <div style={styles.mainPanel}>{renderTaskPanel()}</div>

        {/* 4. 공지글 작성 완료 (우측 고정 패널) */}
        {renderCompletionPanel()}
      </div>
    </div>
  );
}

export default CalendarView;
