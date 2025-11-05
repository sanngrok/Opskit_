import React from 'react';

// --- 🎨 스타일 정의 ---
const COMPLETION_PANEL_WIDTH = '320px';
const styles = {
  container: {
    display: 'flex',
    backgroundColor: '#FFFAFA;', // 전체 배경색
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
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
  },
  logo: {
    color: '#57F',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: '32px',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: '150%' /* 48px */,
    letterSpacing: '0.64px',
    alignSelf: 'flex-start',
  },
  navItem: {
    width: '100%',
    padding: '10px 20px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#8E92BC',
    fontWeight: '600',
    transition: 'all 0.2s ease',
  },

  activeNavItem: {
    backgroundColor: '#F5F5F7', // 이미지에 맞춰 배경색 조정
    color: '#000', // 이미지에 맞춰 텍스트 색상 조정
  },

  mainContent: {
    flexGrow: 1,
    display: 'flex', // 내부 요소들을 세로로 배열하기 위해 Flex 설정
    flexDirection: 'column',
    padding: '35px 35px 35px 35px', // 상하좌우 기본 패딩
    // 우측 패널과의 충돌 방지를 위한 오른쪽 패딩 조정 (이미지 간격에 맞춤)
    paddingRight: `calc(${COMPLETION_PANEL_WIDTH} + 35px)`,
    position: 'relative',
    gap: '30px', // 헤더, 탭, 카드 영역 사이의 간격
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between', // 양 끝 정렬 (제목/우측 아이콘)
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
    padding: '20x',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    minHeight: '650px', // 최소 높이 지정하여 우측 패널과 대략적인 비율 맞추기
  },
  searchBarContainer: {
    position: 'relative',
    marginBottom: '30px',
    backgroundColor: '#fff',
    border: '1px solid #ddd',
    borderRadius: '5px',
    padding: '0 15px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
  },
  searchBarInput: {
    border: 'none',
    outline: 'none',
    flexGrow: 1,
    fontSize: '15px',
  },
  completionPanel: {
    width: COMPLETION_PANEL_WIDTH,
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    position: 'fixed',
    right: '20px',
    top: '30px',
    height: 'calc(100vh - 60px)',
    overflowY: 'auto',
    zIndex: 100,
  },
  // 입력 필드 공통 스타일
  inputField: {
    width: 'calc(100% - 20px)',
    padding: '10px 14px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    alignItems: 'center',
    fontSize: '15px',
  },
};

// --- 🛠️ 컴포넌트 구현 ---
function CalendarView() {
  // 디자인 이미지와 동일한 탭 상태
  const topTabs = [];
  const activeTopTab = '공지 작성';
  const subTabs = ['회의', '모집', '행사', '공지', '변경', '사재문'];
  const activeSubTab = '공지'; // 디자인 이미지에서는 '공지'가 선택되어 있지 않지만, 편의상 '공지'로 설정

  const renderHeader = () => (
    <div style={styles.header}>
      {/* 좌측 제목 */}
      <div style={styles.titleContainer}>
        <div style={styles.title}>
          작성자
          <br />
          <span
            style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}
          >
            공지글을 만들어보세요!
          </span>
        </div>
      </div>

      {/* 우측 상단 유저 아이콘 및 달력 UI */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <span style={{ color: '#999', cursor: 'pointer' }}>🔔</span>
        <img
          src="https://via.placeholder.com/40"
          alt="프로필 이미지"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            objectFit: 'cover',
          }}
        />

        {/* 달력 UI */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            color: '#666',
            fontSize: '14px',
          }}
        >
          <span style={{ cursor: 'pointer', padding: '5px' }}>&lt;</span>
          <span style={{ fontWeight: 'bold' }}>July 2024</span>
          <span style={{ cursor: 'pointer', padding: '5px' }}>&gt;</span>

          {/* 날짜 그리드 */}
          <div style={{ display: 'flex', gap: '5px', marginLeft: '10px' }}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
              <div
                key={day + index}
                style={{
                  width: '25px',
                  height: '25px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: index === 0 || index === 6 ? '#ff6666' : '#666',
                  fontSize: '12px',
                }}
              >
                {day}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '5px' }}>
            {['10', '11', '12', '13', '14', '15', '16'].map((date) => (
              <div
                key={date}
                style={{
                  width: '25px',
                  height: '25px',
                  backgroundColor: date === '14' ? '#0056b3' : 'white',
                  color: date === '14' ? 'white' : '#666',
                  borderRadius: '4px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '12px',
                  cursor: 'pointer',
                  border: date !== '14' ? '1px solid #eee' : 'none',
                }}
              >
                {date}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTaskPanel = () => (
    <div style={styles.taskPanel}>
      {/* 상단 탭 네비게이션 */}
      <div
        style={{
          display: 'flex',
          gap: '15px',
          marginBottom: '20px',
          borderBottom: '2px solid #eee',
          paddingBottom: '10px',
        }}
      >
        {topTabs.map((item) => (
          <span
            key={item}
            style={{
              fontWeight: item === activeTopTab ? 'bold' : 'normal',
              color: item === activeTopTab ? '#333' : '#999',
              paddingBottom: '5px',
              borderBottom: item === activeTopTab ? '2px solid #333' : 'none',
              cursor: 'pointer',
            }}
          >
            {item}
          </span>
        ))}
      </div>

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
      <h2 style={{ fontSize: '18px', marginBottom: '20px', fontWeight: '600' }}>
        공지글 작성
      </h2>

      {/* 서브 탭 (체크박스 스타일) */}
      <div
        style={{
          display: 'flex',
          gap: '15px',
          marginBottom: '30px',
          fontSize: '14px',
        }}
      >
        {subTabs.map((item) => (
          <label
            key={item}
            style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            <input type="checkbox" checked={item === activeSubTab} readOnly />
            {item}
          </label>
        ))}
      </div>

      {/* 입력 필드 그룹 */}
      {['이름', '장소', '요약', '행사', '마감일'].map((label) => (
        <div key={label} style={{ marginBottom: '15px' }}>
          <div
            style={{
              fontSize: '14px',
              color: '#333',
              marginBottom: '5px',
              fontWeight: '600',
            }}
          >
            {label}
          </div>
          <input
            type="text"
            style={styles.inputField}
            defaultValue={
              label === '마감일' ? '04/09/2024' : label === '이름' ? 's' : 'd'
            }
          />
        </div>
      ))}

      {/* 작성 버튼 */}
      <button
        style={{
          backgroundColor: '#0066cc',
          color: 'white',
          padding: '12px 25px',
          border: 'none',
          borderRadius: '5px',
          marginTop: '20px',
          cursor: 'pointer',
          fontWeight: 'bold',
          alignSelf: 'flex-start', // 왼쪽 정렬
        }}
      >
        공지글 작성하기
      </button>
    </div>
  );

  const renderCompletionPanel = () => (
    <div style={styles.completionPanel}>
      <h2 style={{ fontSize: '18px', marginBottom: '15px', fontWeight: '600' }}>
        공지글 작성 완료!
      </h2>
      <div
        style={{
          border: '1px solid #ddd',
          padding: '15px',
          borderRadius: '5px',
          backgroundColor: '#fff', // 배경색 흰색으로 변경
          flexGrow: 1, // 남은 공간 모두 차지
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>
            [Semicolon; 2025-1 Feedback 설문]
          </div>
          <p style={{ fontSize: '14px', lineHeight: '1.6' }}>안녕하세요.</p>
          <p
            style={{
              fontSize: '14px',
              lineHeight: '1.6',
              marginTop: '15px',
              paddingLeft: '8px',
            }}
          >
            📌 **설문 기간: 0000.00.00~0000.00.00**
          </p>
        </div>

        {/* 버튼 영역 */}
        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          <button
            style={{
              backgroundColor: '#1b5e20', // 이미지에 맞춰 짙은 녹색으로 변경
              color: 'white',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            다시 출력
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
