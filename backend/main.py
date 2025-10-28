from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import notice, events, stats, templates

app = FastAPI(
    title="OpsKit API",
    description="내부 운영 자동화 툴 API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 라우터 등록
app.include_router(notice.router, prefix="/api/notice", tags=["공지 생성"])
app.include_router(events.router, prefix="/api/events", tags=["일정 관리"])
app.include_router(stats.router, prefix="/api/stats", tags=["통계 분석"])
app.include_router(templates.router, prefix="/api/templates", tags=["템플릿 관리"])

@app.get("/")
def read_root():
    return {"message": "🧭 OpsKit API v1.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
