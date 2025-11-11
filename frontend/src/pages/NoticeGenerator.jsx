import React, { useState } from 'react';

// --- 🎨 스타일 정의 ---
const COMPLETION_PANEL_WIDTH = '320px';
const BORDER_COLOR = '#ddd';
const PRIMARY_COLOR = '#4454EE';
const LIGHT_HOVER_COLOR = '#F0F0FF';

const styles = {
  container: {
    display: 'flex',
    backgroundColor: '#FFFAFA',
    minHeight: '100vh',
    fontFamily: 'Inter, Arial, sans-serif',
    color: '#141522',
  },
  sidebar: {
    width: '252px',
    backgroundColor: 'white',
    padding: '32px 32px',
    display: 'flex',
    flexDirection: 'column',
    position: 'sticky',
    top: 0,
    height: '100vh',
    alignItems: 'center',
    boxShadow: '2px 0 10px rgba(0, 0, 0, 0.03)',
  },
  logo: {
    color: PRIMARY_COLOR,
    fontFamily: 'Poppins, sans-serif',
    fontSize: '32px',
    fontStyle: 'normal',
    fontWeight: 700,
    lineHeight: '150%',
    letterSpacing: '0.64px',
    alignSelf: 'flex-start',
    marginBottom: '40px',
  },
  navItem: {
    width: '100%',
    padding: '12px 15px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '8px',
    gap: '12px',
    color: '#8E92BC',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    marginBottom: '8px',
  },
  activeNavItem: {
    backgroundColor: '#F5F5F7',
    color: '#141522',
    fontWeight: '700',
  },
  mainContent: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '30px 30px',
    paddingRight: `calc(${COMPLETION_PANEL_WIDTH} + 50px)`,
    position: 'relative',
    gap: '30px',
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
    color: '#141522',
    fontFamily: 'Poppins',
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: '150%',
    letterSpacing: '-0.72px',
  },
  mainPanel: {
    display: 'flex',
    gap: '30px',
    alignItems: 'stretch',
  },
  taskPanel: {
    flex: 1,
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
    minHeight: '650px',
  },
  searchBarContainer: {
    position: 'relative',
    marginBottom: '30px',
    backgroundColor: '#fff',
    border: `1px solid ${BORDER_COLOR}`,
    borderRadius: '8px',
    padding: '0 15px',
    height: '45px',
    display: 'flex',
    alignItems: 'center',
  },
  searchBarInput: {
    border: 'none',
    outline: 'none',
    flexGrow: 1,
    fontSize: '15px',
    color: '#333',
  },
  completionPanel: {
    width: COMPLETION_PANEL_WIDTH,
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
    position: 'fixed',
    right: '30px',
    top: '30px',
    height: 'calc(100vh - 60px)',
    overflowY: 'auto',
    zIndex: 100,
  },
  // 입력 필드 공통 스타일
  inputField: {
    width: '100%',
    padding: '12px 14px',
    border: `1px solid ${BORDER_COLOR}`,
    borderRadius: '8px',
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
    userSelect: 'none', // 텍스트 드래그 방지
  },
};

// --- 🛠️ 컴포넌트 구현 ---
function CalendarView() {
  const [activeSubTab, setActiveSubTab] = useState('공지');
  const [selectedDate, setSelectedDate] = useState('11'); // 11일로 초기 선택 (이미지 기반)
  const [hoveredDate, setHoveredDate] = useState(null); // 호버 상태 관리

  const subTabs = ['회의', '모집', '행사', '공지', '변경', '사과문'];
  const datesToShow = [
    { day: 'Mon', date: '10' },
    { day: 'Tue', date: '11', isSelected: true },
    { day: 'Wed', date: '12' },
    { day: 'Thu', date: '13' },
    { day: 'Fri', date: '14' },
    { day: 'Sat', date: '15' },
    { day: 'Sun', date: '16' },
  ];

  // 날짜 버튼 스타일을 계산하는 함수
  const getDateStyle = (dateItem) => {
    const isSelected = dateItem.date === selectedDate;
    const isHovered = dateItem.date === hoveredDate && !isSelected;

    const baseColor = isHovered ? LIGHT_HOVER_COLOR : 'white';

    return {
      ...styles.dateButton,
      backgroundColor: isSelected ? PRIMARY_COLOR : baseColor,
      color: isSelected ? 'white' : '#333',
      border: isSelected ? 'none' : `1px solid ${BORDER_COLOR}`,
      boxShadow: isSelected ? '0 3px 6px rgba(68, 84, 238, 0.3)' : 'none',
    };
  };

  const renderHeader = () => (
    <div style={styles.header}>
      {/* 좌측 제목 */}
      <div style={styles.titleContainer}>
        <div style={styles.title}>
          작성자
          <br />
          <span
            style={{ fontSize: '16px', fontWeight: 'normal', color: '#666' }}
          >
            공지글을 만들어보세요!
          </span>
        </div>
      </div>

      {/* 우측 상단 유저 아이콘 및 달력 UI */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
        <span style={{ color: '#999', cursor: 'pointer', fontSize: '20px' }}>
          🔔
        </span>
        <img
          src="https://placehold.co/40x40/57F/ffffff?text=U"
          alt="프로필 이미지"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            objectFit: 'cover',
            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
          }}
        />

        {/* 달력 UI (이미지 B165FB 기반) */}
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
              color: '#333',
              fontSize: '16px',
              fontWeight: 'bold',
            }}
          >
            <span style={{ cursor: 'pointer', padding: '5px' }}>{'<'}</span>
            <span>11월 2025</span> {/* 이미지에 맞춘 날짜 형식 */}
            <span style={{ cursor: 'pointer', padding: '5px' }}>{'>'}</span>
          </div>

          {/* 날짜 그리드 (요일 및 날짜) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {/* 요일 (Mon, Tue, Wed...) */}
            <div
              style={{
                display: 'flex',
                gap: '10px',
                justifyContent: 'center',
                color: '#666',
                fontSize: '12px',
                fontWeight: '600',
              }}
            >
              {datesToShow.map((item, index) => (
                <div
                  key={'day' + index}
                  style={{ width: '40px', textAlign: 'center' }}
                >
                  {item.day}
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
              {datesToShow.map((item) => {
                return (
                  <div
                    key={item.date}
                    style={getDateStyle(item)}
                    onClick={() => setSelectedDate(item.date)}
                    onMouseEnter={() => setHoveredDate(item.date)}
                    onMouseLeave={() => setHoveredDate(null)}
                  >
                    {item.date}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTaskPanel = () => (
    <div style={styles.taskPanel}>
      {/* 검색 바 */}
      <div style={styles.searchBarContainer}>
        <input
          type="text"
          placeholder="Search Task"
          style={styles.searchBarInput}
        />
        <span style={{ color: '#999', fontSize: '18px' }}>🔍</span>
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
            style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            <input
              type="checkbox"
              checked={item === activeSubTab}
              onChange={() => setActiveSubTab(item)}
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
              color: '#333',
              marginBottom: '8px',
              fontWeight: '600',
            }}
          >
            {label}
          </div>
          <input
            type="text"
            style={styles.inputField}
            // placeholder 속성 제거
            // defaultValue/value 속성 제거
          />
        </div>
      ))}

      {/* 작성 버튼 */}
      <button
        style={{
          backgroundColor: PRIMARY_COLOR,
          color: 'white',
          padding: '12px 25px',
          border: 'none',
          borderRadius: '8px',
          marginTop: '20px',
          cursor: 'pointer',
          fontWeight: 'bold',
          alignSelf: 'flex-start',
          boxShadow: '0 4px 10px rgba(68, 84, 238, 0.4)',
          transition: 'background-color 0.2s',
        }}
        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#5868FF')}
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
              color: '#141522',
            }}
          >
            [Semicolon; 2025-1 Feedback 설문]
          </div>
          <p style={{ fontSize: '14px', lineHeight: '1.7', color: '#333' }}>
            안녕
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
            📌 **설문 기간: 0000.00.00 ~ 0000.00.00**
            <br />
            📍 **링크: [설문 링크 삽입]**
          </div>
        </div>

        {/* 버튼 영역 */}
        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          <button
            style={{
              backgroundColor: '#1b5e20', // 진한 녹색
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              boxShadow: '0 2px 5px rgba(27, 94, 32, 0.4)',
              transition: 'background-color 0.2s',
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
        <div style={styles.logo}>OP</div>
        <div style={{ ...styles.navItem }}>
          <span style={{ fontSize: '18px' }}>💬</span> Overview
        </div>
        {/* 활성화된 Task 메뉴 */}
        <div style={{ ...styles.navItem, ...styles.activeNavItem }}>
          <span style={{ fontSize: '18px' }}>📝</span> Task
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
