# backend/main.py
from pathlib import Path
from dotenv import load_dotenv

# 1) .env를 최상단에서 확실히 로드
load_dotenv(dotenv_path=Path(__file__).with_name(".env"), override=True)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 2) 라우터 임포트
from routes import notice, events, stats, templates
from routes.debug import router as debug_router  # 디버그

# 3) 앱 생성
app = FastAPI(
    title="OpsKit API",
    description="내부 운영 자동화 툴 API",
    version="1.0.0",
)

# 4) CORS (localhost/127.0.0.1 둘 다 열어두기)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 5) 라우터 등록 — prefix 명시 중요!
app.include_router(debug_router,   prefix="/api/debug",    tags=["Debug"])      # ✅ 여기!
app.include_router(notice.router,  prefix="/api/notice",   tags=["공지 생성"])
app.include_router(events.router,  prefix="/api/events",   tags=["일정 관리"])
app.include_router(stats.router,   prefix="/api/stats",    tags=["통계 분석"])
app.include_router(templates.router, prefix="/api/templates", tags=["템플릿 관리"])

# 6) 헬스체크
@app.get("/")
def read_root():
    return {"message": "🧭 OpsKit API v1.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
