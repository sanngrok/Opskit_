# backend/routes/debug.py
from fastapi import APIRouter, Query
import os, requests

router = APIRouter()  # prefix는 main.py에서 "/api/debug"로 붙임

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
