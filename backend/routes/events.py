from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter()

class EventCreate(BaseModel):
    title: str
    start: datetime
    end: Optional[datetime] = None
    location: str
    description: Optional[str] = ""
    tags: Optional[List[str]] = []

class EventUpdate(BaseModel):
    title: Optional[str] = None
    start: Optional[datetime] = None
    end: Optional[datetime] = None
    location: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[List[str]] = None

# 임시 저장소 (실제로는 DB 사용)
events_db = []

@router.get("")
async def get_events(
    start: str = Query(..., description="시작일 (YYYY-MM-DD)"),
    end: str = Query(..., description="종료일 (YYYY-MM-DD)")
):
    """일정 목록 조회"""
    return {
        "status": "success",
        "data": {
            "events": events_db,
            "total": len(events_db)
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
    # TODO: 실제 수정 로직 구현
    return {
        "status": "success",
        "data": {
            "event": {
                "id": event_id,
                **event.dict(exclude_unset=True),
                "updated_at": datetime.now().isoformat()
            }
        }
    }

@router.delete("/{event_id}")
async def delete_event(event_id: int):
    """일정 삭제"""
    # TODO: 실제 삭제 로직 구현
    return {
        "status": "success",
        "message": "일정이 삭제되었습니다."
    }

@router.post("/{event_id}/google-link")
async def create_google_calendar_link(event_id: int):
    """Google Calendar 링크 생성"""
    # TODO: 실제 링크 생성 로직 구현
    return {
        "status": "success",
        "data": {
            "google_calendar_url": f"https://calendar.google.com/calendar/render?action=TEMPLATE&text=Event_{event_id}"
        }
    }
    