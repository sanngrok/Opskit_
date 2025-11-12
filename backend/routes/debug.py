# backend/routes/debug.py
from fastapi import APIRouter, Query, UploadFile, File, HTTPException
import os, requests, csv, io, datetime

router = APIRouter()  # main.py 에서 prefix="/api/debug" 로 include 가정

# 인메모리 저장소 (서버 재시작 시 초기화)
EVENTS: list[dict] = []
STATS_CACHE: dict = {}

# -------- Events (Optional: 프론트에서 아직 사용 중이면 유지) --------
@router.get("/events")
def list_events():
    return {"events": EVENTS}

@router.post("/events")
def create_event(payload: dict):
    # 기대 필드: title, start, end(optional), allDay(optional)
    new = {
        "id": int(datetime.datetime.utcnow().timestamp() * 1000),
        "title": payload.get("title", "Untitled"),
        "start": payload.get("start"),
        "end": payload.get("end"),
        "allDay": bool(payload.get("allDay", False)),
        "created_at": datetime.datetime.utcnow().isoformat()
    }
    if not new["start"]:
        raise HTTPException(400, "start 필드가 없습니다.")
    EVENTS.append(new)
    return {"event": new}

@router.put("/events/{event_id}")
def update_event(event_id: int, payload: dict):
    for i, e in enumerate(EVENTS):
        if e["id"] == event_id:
            EVENTS[i] = {
                **e,
                "title": payload.get("title", e["title"]),
                "start": payload.get("start", e["start"]),
                "end": payload.get("end", e.get("end")),
                "allDay": bool(payload.get("allDay", e.get("allDay", False))),
                "updated_at": datetime.datetime.utcnow().isoformat()
            }
            return {"event": EVENTS[i]}
    raise HTTPException(404, "event not found")

@router.delete("/events/{event_id}")
def delete_event(event_id: int):
    before = len(EVENTS)
    EVENTS[:] = [e for e in EVENTS if e["id"] != event_id]
    return {"removed": before - len(EVENTS)}

# -------- Stats (CSV 업로드 간단 버전) --------
@router.post("/stats/upload")
async def upload_stats(file: UploadFile = File(...)):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")
    reader = csv.DictReader(io.StringIO(text))
    rows = [r for r in reader]
    if not rows:
        raise HTTPException(400, "빈 CSV")
    headers = list(rows[0].keys())
    numeric = {}
    for h in headers:
        nums = []
        for r in rows:
            v = r.get(h)
            if v is None: 
                continue
            try:
                nums.append(float(v))
            except:
                pass
        if nums:
            numeric[h] = {
                "count": len(nums),
                "min": min(nums),
                "max": max(nums),
                "avg": sum(nums)/len(nums)
            }
    STATS_CACHE.update({"headers": headers, "rows": rows[:500], "numeric": numeric})
    return {"headers": headers, "rows": rows[:100], "numeric": numeric}

@router.get("/stats")
def get_stats():
    if not STATS_CACHE:
        return {"headers": [], "rows": [], "numeric": {}}
    return STATS_CACHE

# -------- Env / Gemini Debug --------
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
    models = [
        {"name": m.get("name"), "methods": m.get("supportedGenerationMethods", [])}
        for m in data.get("models", [])
    ]
    gen = [m for m in models if "generateContent" in (m.get("methods") or [])]
    return {"status": r.status_code, "generateContent": gen, "all_sample": models[:20]}

@router.get("/gemini-ping")
def gemini_ping(model: str = Query(None, description="테스트할 모델명(미지정시 .env 사용)")):
    key = os.getenv("GEMINI_API_KEY")
    m = model or os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1/models/{m}:generateContent"
    body = {"contents":[{"role":"user","parts":[{"text":"ping"}]}]}
    r = requests.post(
        url,
        headers={"x-goog-api-key": key, "Content-Type": "application/json"},
        json=body,
        timeout=30
    )
    try:
        data = r.json()
    except Exception:
        data = {"raw": r.text}
    return {"model": m, "status": r.status_code, "ok": r.ok, "body": data}
