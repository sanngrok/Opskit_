import React from 'react';

// --- 🎨 스타일 정의 ---
const COMPLETION_PANEL_WIDTH = '280px';
const styles = {
  container: {
    display: 'flex',
    backgroundColor: '#f5f5f5', // 전체 배경색
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
    // 한국어 폰트가 지정되지 않아 Arial로 대체했지만, 실제 프로젝트에서는 noto-sans-kr 등을 사용하는 것이 좋습니다.
  },
  sidebar: {
    width: '250px',
    backgroundColor: 'white',
    padding: '20px 0',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '2px 0 5px rgba(0, 0, 0, 0.05)',
    position: 'sticky', // 스크롤 시 고정
    top: 0,
    height: '100vh',
    alignItems: 'center',
  },
  logo: {
    color: '#000',
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '40px',
    alignSelf: 'flex-start',
    paddingLeft: '30px',
  },
  navItem: {
    width: '100%',
    padding: '15px 30px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#666',
    fontWeight: '500',
    transition: 'all 0.2s ease',
  },

  activeNavItem: {
    backgroundColor: '#f0f0f5', // 이미지에 맞춰 배경색 조정
    color: '#000', // 이미지에 맞춰 텍스트 색상 조정
    borderLeft: '3px solid #000', // 이미지에 맞춰 왼쪽 border로 변경 (원래 Figma에는 왼쪽 border는 안 보임)
    fontWeight: 'bold',
  },
  mainContent: {
    flexGrow: 1,
    padding: '30px',
    // 우측 고정 패널 너비와 간격을 더해 패딩 설정
    paddingRight: `calc(${COMPLETION_PANEL_WIDTH} + 50px)`,
    position: 'relative',
  },
  header: {
    display: 'flex',
    justifyContent: 'flex-end', // 오른쪽으로 정렬
    alignItems: 'center',
    marginBottom: '30px',
    paddingRight: '20px', // 우측 고정 패널과 간격 유지
  },
  titleContainer: {
    alignSelf: 'flex-start',
    flexGrow: 1,
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
  },
  mainPanel: {
    display: 'flex',
    gap: '30px',
    alignItems: 'stretch',
  },
  taskPanel: {
    flex: 1,
    backgroundColor: 'white',
    padding: '25px',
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
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '15px',
  },
};

// --- 🛠️ 컴포넌트 구현 ---
function CalendarView() {
  // 디자인 이미지와 동일한 탭 상태
  const topTabs = ['작업 등록', '폼 통계', '공지 작성'];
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
          <p style={{ fontSize: '14px', lineHeight: '1.6' }}>
            안녕하세요, Semicolon; 5기 운영진입니다.
          </p>
          <p style={{ fontSize: '14px', lineHeight: '1.6', marginTop: '10px' }}>
            모두 방학 잘 보내고 계신가요?
          </p>
          <p style={{ fontSize: '14px', lineHeight: '1.6', marginTop: '15px' }}>
            2025년도 1학기를 마무리하며, 그간의 활동에 대한 피드백 설문을
            진행하고자 합니다.
          </p>
          <p
            style={{
              fontSize: '14px',
              lineHeight: '1.6',
              marginTop: '15px',
              paddingLeft: '8px',
            }}
          >
            📌 **설문 기간: 2025년 7월 30일(수) ~ 2025년 8월 10일(일)**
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
