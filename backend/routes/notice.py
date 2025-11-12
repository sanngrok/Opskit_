from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel, Field
from typing import List, Optional, Union
from datetime import datetime
from dateutil import parser as dtparser  # ← 유연 파싱

from services.notice_generator import NoticeInput, generate_notice_text
from services.notice_llm import generate_announcements_gemini_legacy

router = APIRouter()

# (선택) 한글 카테고리 → 영문 키 매핑
CATEGORY_MAP = {
    "회의": "meeting",
    "모집": "recruit",
    "행사": "event",
    "공지": "notice",
    "변경": "change",
    "사과문": "apology",
}

def parse_date_flex(d: Union[str, datetime]) -> datetime:
    if isinstance(d, datetime):
        return d
    try:
        return dtparser.parse(d)
    except Exception:
        raise HTTPException(status_code=422, detail=f"date 파싱 실패: {d!r}")

class NoticeRequest(BaseModel):
    title: str
    # ← 문자열/Datetime 모두 허용하여 프런트 자유 입력 대응
    date: Union[str, datetime]
    location: str
    summary: str = ""
    tags: List[str] = Field(default_factory=list)
    template_id: Optional[int] = 1
    count: Optional[int] = 4
    category: Optional[str] = None

@router.post("/generate")
async def generate_notice(
    request: NoticeRequest,
    req: Request,
    llm: bool = Query(False, description="LLM 사용 여부"),
    provider: str = Query("gemini", description="LLM 제공자 (gemini 등)"),
    fallback_on_error: bool = Query(True, description="LLM 실패 시 템플릿으로 폴백")
):
    if not request.title or not request.location:
        raise HTTPException(status_code=400, detail="title/location은 필수입니다.")

    # 유연 파싱 + 개수 클램핑
    dt = parse_date_flex(request.date)
    count = max(3, min(5, request.count or 4))

    # 카테고리 매핑(선택)
    category_hint = CATEGORY_MAP.get((request.category or "").strip(), request.category)

    # LLM 경로
    if llm:
        prov = provider.lower().strip()
        if prov == "gemini":
            try:
                texts = generate_announcements_gemini_legacy(
                    title=request.title,
                    date=dt,
                    location=request.location,
                    summary=request.summary,
                    tags=request.tags,
                    count=count,
                    category=category_hint,
                )
                notices = [
                    {"id": f"llm-{i}", "text": t, "created_at": datetime.now().isoformat()}
                    for i, t in enumerate(texts)
                ]
                return {
                    "status": "success",
                    "data": {"notices": notices, "total": len(notices), "source": "gemini-legacy"},
                }
            except Exception as e:
                if not fallback_on_error:
                    raise HTTPException(status_code=503, detail=f"LLM 생성 실패: {e}")
                # ← 폴백: 템플릿 결과로라도 응답 (프론트 UX 안정)
                payload = NoticeInput(
                    title=request.title,
                    date=dt,
                    location=request.location,
                    summary=request.summary or "",
                    tags=request.tags or [],
                    template_id=request.template_id,
                )
                notices = [
                    {**generate_notice_text(payload), "created_at": datetime.now().isoformat()}
                    for _ in range(count)
                ]
                return {
                    "status": "success",
                    "data": {
                        "notices": notices,
                        "total": len(notices),
                        "source": "template",
                        "warning": f"LLM 실패: {e}",
                    },
                }
        else:
            raise HTTPException(status_code=400, detail=f"지원하지 않는 provider: {provider}")

    # 템플릿 경로(기본)
    payload = NoticeInput(
        title=request.title,
        date=dt,
        location=request.location,
        summary=request.summary or "",
        tags=request.tags or [],
        template_id=request.template_id,
    )
    notices = [
        {**generate_notice_text(payload), "created_at": datetime.now().isoformat()}
        for _ in range(count)
    ]
    return {
        "status": "success",
        "data": {"notices": notices, "total": len(notices), "source": "template"},
    }

@router.get("/health")
def notice_health():
    return {"ok": True, "router": "notice", "generate_path_example": "/api/notice/generate"}
