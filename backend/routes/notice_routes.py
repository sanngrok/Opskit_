from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
import logging

# 로거 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# services.notice_llm에서 함수 가져오기
try:
    from services.notice_llm import generate_announcements_gemini_legacy
    logger.info("✅ notice_llm 모듈 로드 성공")
except ImportError as e:
    logger.error(f"⚠️ notice_llm 로드 실패: {e}")
    generate_announcements_gemini_legacy = None

notice_router = APIRouter()

class NoticeRequest(BaseModel):
    title: str = "제목 없음"
    date: str
    location: str = "장소 미정"
    summary: str = ""
    category: str = "공지"
    tags: List[str] = []
    count: int = 4

@notice_router.get("/test")
async def test_endpoint():
    """테스트 엔드포인트"""
    logger.info("🧪 테스트 엔드포인트 호출됨")
    return {
        "status": "ok",
        "message": "Notice API is working!",
        "llm_available": generate_announcements_gemini_legacy is not None
    }

@notice_router.post("/generate")
async def generate_notice(request: NoticeRequest):
    """공지문 생성 API"""
    logger.info("=" * 60)
    logger.info("📝 공지문 생성 요청 받음")
    logger.info(f"  - 제목: {request.title}")
    logger.info(f"  - 카테고리: {request.category}")
    logger.info(f"  - 날짜: {request.date}")
    logger.info(f"  - 장소: {request.location}")
    logger.info(f"  - 요약: {request.summary}")
    logger.info(f"  - 개수: {request.count}")
    
    try:
        if generate_announcements_gemini_legacy is None:
            logger.error("❌ LLM 모듈 없음")
            raise HTTPException(
                status_code=500, 
                detail="notice_llm 모듈을 불러올 수 없습니다."
            )
        
        # 날짜 파싱
        try:
            date = datetime.fromisoformat(request.date.replace('Z', '+00:00'))
            logger.info(f"✅ 날짜 파싱 성공: {date}")
        except Exception as e:
            logger.warning(f"⚠️ 날짜 파싱 실패: {e}")
            date = datetime.now()
        
        # LLM 호출
        logger.info("🤖 Gemini API 호출 시작...")
        options = generate_announcements_gemini_legacy(
            title=request.title,
            date=date,
            location=request.location,
            summary=request.summary,
            tags=request.tags,
            count=request.count,
            category=request.category
        )
        
        logger.info(f"✅ 생성 완료! 공지문 {len(options)}개")
        
        # 각 공지문 로깅
        for i, notice in enumerate(options):
            preview = notice[:50] + "..." if len(notice) > 50 else notice
            logger.info(f"  [{i+1}] {preview}")
        
        response_data = {
            "success": True,
            "options": options,
            "count": len(options)
        }
        
        logger.info(f"📤 응답 전송: {len(options)}개 공지문")
        logger.info("=" * 60)
        
        return response_data
        
    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ 공지문 생성 오류: {str(e)}")
        import traceback
        logger.error(traceback.format_exc())
        logger.error("=" * 60)
        raise HTTPException(status_code=500, detail=str(e))
