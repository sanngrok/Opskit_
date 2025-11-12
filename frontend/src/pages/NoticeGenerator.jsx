import React, { useState, useEffect } from 'react';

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

// 기존 API_BASE 사용 대신 절대 ORIGIN 활용
const BACKEND_ORIGIN =
  window.__BACKEND_ORIGIN__ ||
  process.env.REACT_APP_BACKEND_ORIGIN ||
  'http://localhost:8000';
const HEALTH_URL = `${BACKEND_ORIGIN}/api/notice/health`;
const GENERATE_URL = `${BACKEND_ORIGIN}/api/notice/generate?llm=false`;

// --- 🛠️ 컴포넌트 구현 ---
function NoticeGenerator() {
  // 탭/카테고리
  const subTabs = ['회의', '모집', '행사', '공지', '변경', '사재문'];
  const [activeSubTab, setActiveSubTab] = useState('공지');

  // 폼 상태
  const [title, setTitle] = useState('s');
  const [location, setLocation] = useState('d');
  const [summary, setSummary] = useState('d');
  const [deadline, setDeadline] = useState('04/09/2024');

  // 요청 상태
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState([]);
  const [health, setHealth] = useState('연결 확인 중...');

  // 헬스 체크
  useEffect(() => {
    fetch(HEALTH_URL)
      .then(r => {
        if (r.ok) setHealth('백엔드 연결됨 ✅');
        else setHealth('헬스 실패 ❌');
      })
      .catch(() => setHealth('연결 실패 ❌'));
  }, []);

  const renderHeader = () => (
    <div style={styles.header}>
      {/* 좌측 제목 */}
      <div style={styles.titleContainer}>
        <div style={styles.title}>
          작성자
          <br />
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
      {/* 상단 탭 네비게이션 제거됨 (topTabs / activeTopTab 미사용) */}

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
      <div style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>상태: {health}</div>

      {/* 서브 탭 (단일 선택) */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', fontSize: '14px' }}>
        {subTabs.map((item) => (
          <label key={item} style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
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
      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontSize: '14px', color: '#333', marginBottom: '5px', fontWeight: '600' }}>이름</div>
        <input type="text" style={styles.inputField} value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontSize: '14px', color: '#333', marginBottom: '5px', fontWeight: '600' }}>장소</div>
        <input type="text" style={styles.inputField} value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontSize: '14px', color: '#333', marginBottom: '5px', fontWeight: '600' }}>요약</div>
        <input type="text" style={styles.inputField} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </div>
      <div style={{ marginBottom: '15px' }}>
        <div style={{ fontSize: '14px', color: '#333', marginBottom: '5px', fontWeight: '600' }}>마감일</div>
        <input type="text" style={styles.inputField} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </div>

      {/* 작성 버튼 */}
      <button
        onClick={async () => {
          setError('');
          if (!title.trim() || !location.trim()) {
            setError('제목/장소는 필수입니다.');
            return;
          }
          setLoading(true);
          try {
            const res = await fetch(GENERATE_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                title: title.trim(),
                date: deadline,
                location: location.trim(),
                summary: summary.trim(),
                tags: [],
                template_id: 1,
                count: 4,
                category: activeSubTab,
              }),
            });
            const raw = await res.text();
            if (raw.startsWith('<')) throw new Error('라우터 404 또는 프록시 설정 확인 필요');
            const json = JSON.parse(raw);
            if (!res.ok) throw new Error(json?.detail || `HTTP ${res.status}`);
            setGenerated(json?.data?.notices || []);
          } catch (e) {
            setError(`생성 실패: ${e.message}`);
            setGenerated([]);
          } finally {
            setLoading(false);
          }
        }}
        style={{
          backgroundColor: '#0066cc',
          color: 'white',
          padding: '12px 25px',
          border: 'none',
          borderRadius: '5px',
          marginTop: '20px',
          cursor: 'pointer',
          fontWeight: 'bold',
          alignSelf: 'flex-start',
        }}
        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#857aff')}
        onMouseOut={(e) =>
          (e.currentTarget.style.backgroundColor = PRIMARY_COLOR)
        }
      >
        {loading ? '생성 중...' : '공지글 작성하기'}
      </button>
      {error && <div style={{ color: '#d00', marginTop: 10, fontSize: 13 }}>{error}</div>}
    </div>
  );

  // 결과 정규화 유틸
  const normalizeNotice = (item, idx) => {
    if (!item) return { id: idx, title: '제목 없음', date: '', place: '', body: [] };
    // 템플릿/LLM 문자열
    const raw = item.text || (typeof item === 'string' ? item : '');
    if (raw) {
      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      let title = lines[0] || '공지';
      let date = ''; let place = ''; const body = [];
      lines.slice(1).forEach(l => {
        if (!date && /^일시\s*[:：]/.test(l)) date = l.replace(/^일시\s*[:：]\s*/, '');
        else if (!place && /^장소\s*[:：]/.test(l)) place = l.replace(/^장소\s*[:：]\s*/, '');
        else body.push(l);
      });
      return { id: item.id || `n-${idx}`, title, date, place, body };
    }
    // 객체 형태(키 존재 가정)
    return {
      id: item.id || `n-${idx}`,
      title: item.title || '공지',
      date: item.date || '',
      place: item.location || item.place || '',
      body: [item.summary || item.content || '']
    };
  };

  const renderCompletionPanel = () => (
    <div style={styles.completionPanel}>
      <h2 style={{ fontSize: '18px', marginBottom: '15px', fontWeight: '600' }}>
        공지글 작성 결과
      </h2>
      <div
        style={{
          border: '1px solid #ddd',
          padding: '15px',
          borderRadius: '5px',
          backgroundColor: '#fff',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {!loading && generated.length === 0 && (
          <div style={{ color: '#666', fontSize: 14 }}>결과가 여기에 표시됩니다.</div>
        )}
        {loading && <div style={{ color: '#666', fontSize: 14 }}>생성 중...</div>}

        {generated.map((item, idx) => {
          const n = normalizeNotice(item, idx);
          return (
            <div
              key={n.id}
              style={{
                border: '1px solid #e6e6e6',
                padding: '12px 14px',
                borderRadius: 8,
                background: '#fafafa',
                display: 'flex',
                flexDirection: 'column',
                gap: 6
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: '#d13d8e' }}>📢</span>
                {n.title}
              </div>
              {(n.date || n.place) && (
                <div style={{ fontSize: 12, lineHeight: '1.5', color: '#444', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {n.date && <span>일시: {n.date}</span>}
                  {n.place && <span>장소: {n.place}</span>}
                </div>
              )}
              {n.body.length > 0 && (
                <div style={{ fontSize: 12, lineHeight: '1.6', color: '#333' }}>
                  {n.body.map((l, i) => <div key={i} style={{ whiteSpace: 'pre-wrap' }}>{l}</div>)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      {/* 1. 사이드바 */}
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
        {/* 4. 공지글 결과 (우측 패널) */}
        {renderCompletionPanel()}
      </div>
    </div>
  );
}

export default NoticeGenerator;
