# backend/main.py
from pathlib import Path
from dotenv import load_dotenv
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

# 표준 출력 버퍼링 비활성화
sys.stdout.reconfigure(line_buffering=True)

# 1) .env를 최상단에서 확실히 로드
load_dotenv(dotenv_path=Path(__file__).with_name(".env"), override=True)

# 로깅 설정
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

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
try:
    from routes.notice_routes import notice_router
    app.include_router(notice_router, prefix="/api/notice", tags=["notice"])
    logger.info("✅ Notice 라우터 등록 완료")
except Exception as e:
    logger.error(f"⚠️ Notice 라우터 등록 실패: {e}")

@app.get("/")
def read_root():
    logger.info("📍 Root 엔드포인트 호출")
    return {"message": "OpsKit Backend API", "status": "running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    logger.info("🚀 서버 시작 중...")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
