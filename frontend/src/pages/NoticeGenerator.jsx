import React, { useState, useEffect } from 'react';

// --- 🎨 스타일 정의 ---
const COMPLETION_PANEL_WIDTH = '320px';
const styles = {
  container: {
    display: 'flex',
    backgroundColor: '#FFFAFA', // 세미콜론 제거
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
  inputField: {
    width: 'calc(100% - 20px)',
    padding: '10px 14px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    alignItems: 'center',
    fontSize: '15px',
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
      {/* 상단 탭 네비게이션 제거됨 (topTabs / activeTopTab 미사용) */}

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
        {/* 4. 공지글 결과 (우측 패널) */}
        {renderCompletionPanel()}
      </div>
    </div>
  );
}

export default NoticeGenerator;
