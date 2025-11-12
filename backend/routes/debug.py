# backend/routes/debug.py
from fastapi import APIRouter, Query, UploadFile, File, HTTPException
from pydantic import BaseModel
from prisma import Prisma
import os, requests, datetime, csv, io

router = APIRouter()  # prefix는 main.py에서 "/api/debug"로 붙임

# Prisma 클라이언트 (요청 시 지연 연결)
prisma = Prisma()

async def ensure_prisma():
    if not prisma.is_connected():
        await prisma.connect()

# 캘린더 이벤트 스키마
class EventIn(BaseModel):
    title: str
    start: datetime.datetime
    end: datetime.datetime | None = None
    allDay: bool = False

# --- Calendar CRUD ---
@router.get("/events")
async def list_events():
    await ensure_prisma()
    rows = await prisma.event.find_many(order={"start": "asc"})
    return {"events": rows}

@router.post("/events")
async def create_event(ev: EventIn):
    await ensure_prisma()
    created = await prisma.event.create(data=ev.model_dump())
    return {"event": created}

@router.put("/events/{event_id}")
async def update_event(event_id: int, ev: EventIn):
    await ensure_prisma()
    updated = await prisma.event.update(
        where={"id": event_id},
        data=ev.model_dump(),
    )
    if not updated:
        raise HTTPException(404, "event not found")
    return {"event": updated}

@router.delete("/events/{event_id}")
async def delete_event(event_id: int):
    await ensure_prisma()
    deleted = await prisma.event.delete(where={"id": event_id})
    return {"removed": 1 if deleted else 0}

# --- (통계 업로드/조회가 이미 있다면 유지) ---
@router.get("/env")
def debug_env():
    v = os.getenv("GEMINI_API_KEY") or ""
    return {"GEMINI_API_KEY_len": len(v), "GEMINI_MODEL": os.getenv("GEMINI_MODEL")}

@router.get("/gemini-models")
def gemini_models():
    key = os.getenv("GEMINI_API_KEY")
    url = "https://generativelanguage.googleapis.com/v1/models"
    r = requests.get(url, headers={"x-goog-api-key": key}, timeout=30)
    try:
        data = r.json()
    except Exception:
        data = {"raw": r.text}
    models = []
    for m in data.get("models", []):
        models.append({
            "name": m.get("name"),
            "methods": m.get("supportedGenerationMethods", [])
        })
    gen = [m for m in models if "generateContent" in (m.get("methods") or [])]
    return {"status": r.status_code, "generateContent": gen, "all_sample": models[:20]}

@router.get("/gemini-ping")
def gemini_ping(model: str = Query(None, description="테스트할 모델명(미지정시 .env 사용)")):
    key = os.getenv("GEMINI_API_KEY")
    m = model or os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1/models/{m}:generateContent"
    body = {"contents":[{"role":"user","parts":[{"text":"ping"}]}]}
    r = requests.post(url, headers={"x-goog-api-key": key, "Content-Type":"application/json"},
                      json=body, timeout=30)
    try:
        data = r.json()
    except Exception:
        data = {"raw": r.text}
    return {"model": m, "status": r.status_code, "ok": r.ok, "body": data}
