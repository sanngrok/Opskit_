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
} from "recharts";
import "../styles/Statistics.css";

function Statistics() {
  const [data, setData] = useState([]);
  const [headers, setHeaders] = useState([]);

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
            const value = row[key].trim();
            converted[key] = isNaN(value) ? value : Number(value);
          });
          return converted;
        });

        setHeaders(Object.keys(parsedData[0]));
        setData(parsedData);
      },
      error: (err) => {
        console.error("❌ CSV 파싱 에러:", err);
      },
    });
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
                    {data.map((row, idx) => (
                      <tr key={idx}>
                        {headers.map((h) => (
                          <td key={h}>{row[h]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2 className="section-title">📈 그래프 시각화</h2>

              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey={headers[0]} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {headers.slice(1).map((key) => (
                      <Line
                        key={key}
                        type="monotone"
                        dataKey={key}
                        stroke="#6d5ef8"
                        strokeWidth={2}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey={headers[0]} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {headers.slice(1).map((key) => (
                      <Bar key={key} dataKey={key} fill="#9a8cff" />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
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
