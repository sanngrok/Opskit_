from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from services.notice_generator import NoticeInput, generate_notice_text  # 기존 템플릿
from services.notice_llm import generate_announcements_llm
from core.settings import OPENAI_API_KEY

router = APIRouter()


class NoticeRequest(BaseModel):
    title: str
    date: datetime
    location: str
    summary: str = ""
    tags: Optional[List[str]] = []
    template_id: Optional[int] = 1
    count: Optional[int] = 4
    category: Optional[str] = None


@router.post("/generate")
def generate_notice(request: NoticeRequest, llm: bool = Query(False, description="LLM 사용 여부")):
    if not request.title or not request.location:
        raise HTTPException(status_code=400, detail="title/location은 필수입니다.")
    count = max(3, min(5, request.count or 4))

    if llm:
        if not OPENAI_API_KEY:
            raise HTTPException(
                status_code=412, detail="OPENAI_API_KEY가 설정되어 있지 않습니다.")
        texts = generate_announcements_llm(
            title=request.title,
            date=request.date,
            location=request.location,
            summary=request.summary,
            tags=request.tags,
            count=count,
            category=request.category,
        )
        notices = [
            {"id": f"llm-{i}", "text": t, "created_at": datetime.now().isoformat()}
            for i, t in enumerate(texts)
        ]
        return {"status": "success", "data": {"notices": notices, "total": len(notices), "source": "llm"}}

    # ← 기본(템플릿) 경로: 기존 로직 유지
    payload = NoticeInput(
        title=request.title,
        date=request.date,
        location=request.location,
        summary=request.summary or "",
        tags=request.tags or [],
        template_id=request.template_id,
    )
    notices = []
    for _ in range(count):
        n = generate_notice_text(payload)
        notices.append({**n, "created_at": datetime.now().isoformat()})
    return {"status": "success", "data": {"notices": notices, "total": len(notices), "source": "template"}}

         