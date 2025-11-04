from fastapi import APIRouter, Query, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from urllib.parse import urlencode, quote

router = APIRouter()

class EventCreate(BaseModel):
    title: str
    start: datetime
    end: Optional[datetime] = None
    location: Optional[str] = ""
    description: Optional[str] = ""
    tags: Optional[List[str]] = []
    category: Optional[str] = "default"
    color: Optional[str] = None
    link: Optional[str] = None
    allDay: Optional[bool] = False

class EventUpdate(BaseModel):
    title: Optional[str] = None
    start: Optional[datetime] = None
    end: Optional[datetime] = None
    location: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[List[str]] = None
    category: Optional[str] = None
    color: Optional[str] = None
    link: Optional[str] = None
    allDay: Optional[bool] = None

# 임시 저장소 (실제로는 DB 사용)
events_db = []
_deleted_stack = []  # 삭제 실행되돌리기 지원

def _overlaps(e_start: datetime, e_end: Optional[datetime], w_start: datetime, w_end: datetime) -> bool:
    if e_end is None:
        e_end = e_start
    return (e_end >= w_start) and (e_start <= w_end)

def _find_event_index(event_id: int) -> int:
    for i, ev in enumerate(events_db):
        if ev["id"] == event_id:
            return i
    return -1

@router.get("")
async def get_events(
    start: str = Query(..., description="시작일 (YYYY-MM-DD)"),
    end: str = Query(..., description="종료일 (YYYY-MM-DD)"),
    category: Optional[List[str]] = Query(None, description="카테고리 필터(복수 허용)"),
    color: Optional[List[str]] = Query(None, description="색상 필터(복수 허용)"),
    tag: Optional[List[str]] = Query(None, description="태그 필터(복수 허용)"),
    q: Optional[str] = Query(None, description="제목/설명 검색어")
):
    """일정 목록 조회(기간 교집합 + 카테고리/색상/태그/검색 필터)"""
    try:
        w_start = datetime.fromisoformat(start)
        w_end = datetime.fromisoformat(end)
    except ValueError:
        raise HTTPException(status_code=400, detail="start/end 날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)")

    filtered = []
    for ev in events_db:
        if not _overlaps(ev["start"], ev.get("end"), w_start, w_end):
            continue
        if category and (ev.get("category") not in set(category)):
            continue
        if color and (ev.get("color") not in set(color)):
            continue
        if tag:
            ev_tags = set(ev.get("tags") or [])
            if not ev_tags.intersection(set(tag)):
                continue
        if q:
            text = f'{ev.get("title","")} {ev.get("description","")}'.lower()
            if q.lower() not in text:
                continue
        filtered.append(ev)

    return {
        "status": "success",
        "data": {
            "events": filtered,
            "total": len(filtered)
        }
    }

@router.post("")
async def create_event(event: EventCreate):
    """일정 생성"""
    new_event = {
        "id": len(events_db) + 1,
        **event.dict(),
        "created_at": datetime.now().isoformat()
    }
    events_db.append(new_event)
    return {
        "status": "success",
        "data": {"event": new_event}
    }

@router.put("/{event_id}")
async def update_event(event_id: int, event: EventUpdate):
    """일정 수정"""
    idx = _find_event_index(event_id)
    if idx < 0:
        raise HTTPException(status_code=404, detail="이벤트를 찾을 수 없습니다.")
    updates = {k: v for k, v in event.dict(exclude_unset=True).items()}
    events_db[idx].update(updates)
    events_db[idx]["updated_at"] = datetime.now().isoformat()
    return {
        "status": "success",
        "data": {"event": events_db[idx]}
    }

@router.delete("/{event_id}")
async def delete_event(event_id: int):
    """일정 삭제(실행되돌리기 지원)"""
    idx = _find_event_index(event_id)
    if idx < 0:
        raise HTTPException(status_code=404, detail="이벤트를 찾을 수 없습니다.")
    deleted = events_db.pop(idx)
    _deleted_stack.append(deleted)
    return {"status": "success", "message": "일정이 삭제되었습니다."}

@router.post("/undo-delete")
async def undo_delete():
    """가장 최근 삭제된 일정 되돌리기"""
    if not _deleted_stack:
        raise HTTPException(status_code=400, detail="되돌릴 삭제 기록이 없습니다.")
    restored = _deleted_stack.pop()
    # 이미 같은 id가 존재하면 새로운 id로 부여
    if any(ev["id"] == restored["id"] for ev in events_db):
        restored = {**restored, "id": len(events_db) + 1}
    events_db.append(restored)
    return {"status": "success", "data": {"event": restored}}

def _fmt_gcal_datetime(dt: datetime, all_day: bool) -> str:
    # Google Calendar URL용 날짜 포맷: allDay는 YYYYMMDD, 시간 포함은 YYYYMMDDTHHMMSS
    if all_day:
        return dt.strftime("%Y%m%d")
    return dt.strftime("%Y%m%dT%H%M%S")

@router.post("/{event_id}/google-link")
async def create_google_calendar_link(event_id: int):
    """Google Calendar 링크 생성(템플릿 URL)"""
    idx = _find_event_index(event_id)
    if idx < 0:
        raise HTTPException(status_code=404, detail="이벤트를 찾을 수 없습니다.")
    ev = events_db[idx]
    all_day = bool(ev.get("allDay"))
    start = ev["start"]
    end = ev.get("end") or start
    dates = f'{_fmt_gcal_datetime(start, all_day)}/{_fmt_gcal_datetime(end, all_day)}'
    params = {
        "action": "TEMPLATE",
        "text": ev.get("title") or "",
        "details": ev.get("description") or "",
        "location": ev.get("location") or "",
        "dates": dates
    }
    url = "https://calendar.google.com/calendar/render?" + urlencode(params, quote_via=quote)
    return {"status": "success", "data": {"google_calendar_url": url}}
