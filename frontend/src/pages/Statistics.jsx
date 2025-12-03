import React, { useState } from "react";
import { Link } from "react-router-dom";
import Papa from "papaparse";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import "../styles/Statistics.css";

function Statistics() {
  const [data, setData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [aggregatedData, setAggregatedData] = useState([]);

  // ✅ 참석 여부 판별 함수
  const parseAttendance = (value) => {
    if (!value) return null;
    const v = String(value).trim().toLowerCase();
    const attending = ["예", "y", "yes", "true", "참석", "o", "ok", "1"];
    const notAttending = ["아니오", "n", "no", "false", "불참", "x", "0"];

    if (attending.includes(v)) return "attending";
    if (notAttending.includes(v)) return "not_attending";
    return null;
  };

  // ✅ 데이터 집계 함수
  const aggregateData = (parsedData, headerList) => {
    const aggregated = [];

    headerList.forEach((header) => {
      const counts = {};
      let hasAttendance = false;

      parsedData.forEach((row) => {
        const value = row[header];

        // 참석 여부 체크
        const attendance = parseAttendance(value);
        if (attendance) {
          hasAttendance = true;
          counts[attendance] = (counts[attendance] || 0) + 1;
          return;
        }

        // 일반 텍스트 집계
        if (value && typeof value === "string") {
          counts[value] = (counts[value] || 0) + 1;
        }
      });

      // 집계 결과가 있으면 추가
      if (Object.keys(counts).length > 0) {
        const items = Object.entries(counts).map(([name, value]) => ({
          name: name === "attending" ? "참석" : name === "not_attending" ? "불참" : name,
          value,
          count: value,
        }));

        aggregated.push({
          header,
          isAttendance: hasAttendance,
          items,
          total: items.reduce((sum, item) => sum + item.value, 0),
        });
      }
    });

    return aggregated;
  };

  // ✅ 파일 업로드 함수
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) {
      console.warn("⚠️ 파일이 선택되지 않았습니다.");
      return;
    }

    console.log("📂 파일 선택됨:", file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      delimiter: ",",
      complete: (results) => {
        console.log("✅ CSV Parsed:", results.data);

        if (!results.data || results.data.length === 0) {
          alert("⚠️ CSV 파일에 데이터가 없습니다!");
          return;
        }

        const parsedData = results.data.map((row) => {
          const converted = {};
          Object.keys(row).forEach((key) => {
            const value = row[key];
            if (!value || value.trim() === "") {
              converted[key] = null;
              return;
            }
            const trimmed = value.trim();
            // 숫자 판별
            if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
              converted[key] = parseFloat(trimmed);
            } else {
              converted[key] = trimmed;
            }
          });
          return converted;
        });

        console.log("📊 변환된 데이터:", parsedData);

        const allHeaders = Object.keys(parsedData[0]);
        console.log("📋 헤더:", allHeaders);

        setHeaders(allHeaders);
        setData(parsedData);

        // 데이터 집계
        const aggregated = aggregateData(parsedData, allHeaders);
        setAggregatedData(aggregated);
        console.log("📊 집계된 데이터:", aggregated);
      },
      error: (err) => {
        console.error("❌ CSV 파싱 에러:", err);
        alert("CSV 파일 파싱 중 오류가 발생했습니다.");
      },
    });
  };

  // ✅ 숫자 컬럼 필터링
  const getNumericHeaders = () => {
    if (data.length === 0) return [];
    return headers.filter((header) => {
      const value = data[0][header];
      return typeof value === "number" && !isNaN(value);
    });
  };

  const numericHeaders = getNumericHeaders();
  const xAxisKey = headers[0];

  // ✅ 색상 팔레트
  const COLORS = ["#6d5ef8", "#9a8cff", "#ff6b9d", "#ffc947", "#4ecdc4", "#45b7d1"];

  // 안전한 라벨 축약
  const safeLabel = (s) => {
    if (!s) return '';
    const str = String(s);
    return str.length > 18 ? str.slice(0, 16) + '…' : str;
  };

  // 차트 공통 레이아웃 스타일
  const chartBoxStyle = {
    border: '1px solid #eee',
    borderRadius: '12px',
    background: '#fff',
    padding: '16px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.04)',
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
          <Link to="/calendar" className="nav-item">
            Calendar
          </Link>
          <Link to="/stats" className="nav-item active">
            Stats
          </Link>
        </nav>
      </aside>

      <div className="content-area">
        <header className="content-header">
          <div>
            <h2 className="greeting">SemiColon;</h2>
            <p className="greeting-sub">Let's analyze your data today!</p>
          </div>
          <div className="header-right">
            <input className="search" placeholder="Search Task" />
            <div className="avatar">;;</div>
          </div>
        </header>

        <div className="stats-page">
          <h1 className="stats-title">📊 CSV 통계 시각화</h1>

          {/* ✅ 업로드 박스 */}
          <div
            className="upload-box"
            onClick={() => document.getElementById("csvUpload").click()}
          >
            <span className="upload-icon">☁️</span>
            <p>CSV 파일을 클릭 또는 드래그하여 업로드하세요</p>
          </div>

          {/* ✅ 숨겨진 input */}
          <input
            id="csvUpload"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            style={{ display: "none" }}
          />

          {data.length > 0 ? (
            <div className="chart-section">
              {/* 데이터 미리보기 */}
              <h2 className="section-title">📋 데이터 미리보기</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {headers.map((header) => (
                        <th key={header}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.slice(0, 10).map((row, idx) => (
                      <tr key={idx}>
                        {headers.map((h) => (
                          <td key={h}>{row[h] !== null ? row[h] : "-"}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.length > 10 && (
                  <p
                    style={{
                      textAlign: "center",
                      marginTop: "10px",
                      color: "#8b8b8b",
                    }}
                  >
                    ... 외 {data.length - 10}개 행
                  </p>
                )}
              </div>

              {/* 집계 통계 */}
              {aggregatedData.length > 0 && (
                <>
                  <h2 className="section-title">📊 집계 통계</h2>
                  {aggregatedData.map((agg, index) => {
                    // 항목 정리: 값 기준 내림차순, 상위 12개까지만 사용
                    const itemsSorted = [...agg.items]
                      .sort((a, b) => (b.value || 0) - (a.value || 0))
                      .slice(0, 12)
                      .map((it) => ({ ...it, name: safeLabel(it.name) }));

                    const hasData = (agg.total || 0) > 0 && itemsSorted.length > 0;

                    return (
                      <div key={index} style={{ marginBottom: '30px' }}>
                        <div style={{ marginBottom: '10px', fontSize: '16px', fontWeight: 600 }}>
                          {agg.header} 집계 (총 {agg.total}명)
                        </div>

                        {!hasData ? (
                          <div className="empty-text" style={{ marginTop: '10px' }}>
                            ⚠️ 집계 가능한 데이터가 없습니다.
                          </div>
                        ) : (
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: itemsSorted.length <= 6 ? '1fr 1fr' : '1fr',
                              gap: '16px',
                            }}
                          >
                            {/* 막대 차트 박스 */}
                            <div style={{ ...chartBoxStyle, minHeight: 340 }}>
                              <ResponsiveContainer width="100%" height={300}>
                                <BarChart
                                  data={itemsSorted}
                                  margin={{ top: 10, right: 20, left: 20, bottom: 40 }}
                                >
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 12 }}
                                    interval={0}
                                    angle={-30}
                                    textAnchor="end"
                                  />
                                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                                  <Tooltip formatter={(value) => [`${value}명`, '']} />
                                  <Legend />
                                  <Bar
                                    dataKey="value"
                                    maxBarSize={40}
                                    radius={[6, 6, 0, 0]}
                                    fill="#6d5ef8"
                                  >
                                    {itemsSorted.map((entry, idx) => (
                                      <Cell key={`cell-b-${idx}`} fill={COLORS[idx % COLORS.length]} />
                                    ))}
                                  </Bar>
                                </BarChart>
                              </ResponsiveContainer>
                            </div>

                            {/* 파이 차트 박스: 항목 2~6개, 총합 > 0일 때만 */}
                            {itemsSorted.length >= 2 && itemsSorted.length <= 6 && agg.total > 0 && (
                              <div style={{ ...chartBoxStyle, minHeight: 340 }}>
                                <ResponsiveContainer width="100%" height={300}>
                                  <PieChart>
                                    <Pie
                                      data={itemsSorted}
                                      cx="50%"
                                      cy="50%"
                                      labelLine={true}
                                      label={({ name, value, percent }) =>
                                        `${name}: ${value}명 (${((percent || 0) * 100).toFixed(0)}%)`
                                      }
                                      outerRadius={100}
                                      dataKey="value"
                                      isAnimationActive={false}
                                    >
                                      {itemsSorted.map((entry, idx) => (
                                        <Cell
                                          key={`cell-p-${idx}`}
                                          fill={COLORS[idx % COLORS.length]}
                                        />
                                      ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => [`${value}명`, '']} />
                                    <Legend />
                                  </PieChart>
                                </ResponsiveContainer>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 상세 통계 박스 */}
                        {hasData && (
                          <div
                            style={{
                              marginTop: '12px',
                              padding: '12px',
                              backgroundColor: '#f9f9f9',
                              borderRadius: '8px',
                              border: '1px solid #eee',
                            }}
                          >
                            {itemsSorted.map((item, idx) => (
                              <div
                                key={idx}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  padding: '6px 0',
                                  fontSize: 14,
                                }}
                              >
                                <span style={{ fontWeight: '600' }}>{item.name}:</span>
                                <span>
                                  {item.count}명 ({(((item.count || 0) / (agg.total || 1)) * 100).toFixed(1)}%)
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}

              {/* 숫자 데이터 차트 */}
              {numericHeaders.length > 0 && (
                <>
                  <h2 className="section-title">📈 숫자 데이터 시각화</h2>
                  <div className="chart-wrap">
                    <h3 style={{ marginBottom: "15px", fontSize: "16px" }}>라인 차트</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={xAxisKey} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        {numericHeaders.map((key, index) => (
                          <Line
                            key={key}
                            type="monotone"
                            dataKey={key}
                            stroke={COLORS[index % COLORS.length]}
                            strokeWidth={2}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </div>
          ) : (
            <p className="empty-text">📁 CSV 파일을 업로드하면 통계가 표시됩니다.</p>
          )}
        </div>

        <footer className="content-footer">
          <span>© {new Date().getFullYear()} OpsKit</span>
        </footer>
      </div>
    </div>
  );
}

export default Statistics;
