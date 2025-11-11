# services/notice_llm.py
"""
Gemini(v1)로 공지 문안을 생성하는 드롭인 모듈.
- v1 REST 엔드포인트만 사용 (v1beta/구형 모델 폴백 제거)
- 출력은 반드시 {"options": [...]} 형태의 JSON 문자열을 받도록 유도
- 후보 텍스트가 비거나 JSON 파싱이 실패하면 RuntimeError 발생 (상위 라우터에서 폴백/오류 처리)
"""

import os
import re
import json
import requests
from datetime import datetime
from typing import List, Optional

# ── 환경 변수 ──────────────────────────────────────────────────────────────────
API_KEY: str = os.getenv("GEMINI_API_KEY", "")
MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
if MODEL.startswith("models/"):  # 사용자가 models/ 접두어로 넣어도 안전하게
    MODEL = MODEL.split("/", 1)[1]

# ── 프롬프트 ───────────────────────────────────────────────────────────────────
SYSTEM_PROMPT = (
    "너는 한국어 공지문 전문 작성가다. 날짜/시간과 장소가 문장 안에 분명히 드러나야 한다. "
    "존댓말, 간결, 과장 금지, 맞춤법 준수. 이모지/특수기호 금지(요청 시에만). "
    "태그가 있으면 마지막 줄에 공백 구분으로 한 줄 배치."
)
JSON_INSTRUCT = '반드시 JSON만 출력: {"options": ["공지문1","공지문2","공지문3","공지문4"]}'

# ── 유틸 ───────────────────────────────────────────────────────────────────────
def _build_user_prompt(
    title: str,
    date: datetime,
    location: str,
    summary: str,
    tags: Optional[List[str]],
    count: int,
    category: Optional[str],
) -> str:
    count = max(3, min(5, count))
    tag_line = ""
    if tags:
        norm = ["#" + t.lower().lstrip("#") for t in tags if t and t.strip()]
        tag_line = " ".join(dict.fromkeys(norm))  # 순서 유지 + 중복 제거
    return (
        f"제목: {title}\n"
        f"일시: {date.strftime('%Y-%m-%d %H:%M')}\n"
        f"장소: {location}\n"
        f"요약: {summary or '(요약 없음)'}\n"
        f"카테고리: {category or '(없음)'}\n"
        f"요청 개수: {count}개\n"
        f"해시태그: {tag_line or '(없음)'}\n\n"
        "응답은 options 배열 JSON만 출력."
    )

def _unwrap_code_fence(s: str) -> str:
    """```json ... ``` 형태의 코드펜스를 벗겨낸다."""
    s = (s or "").strip()
    if s.startswith("```") and s.endswith("```"):
        inner = s.strip("`")
        # 첫 줄에 언어 태그가 있으면 제거
        inner = re.sub(r"^(\w+)\n", "", inner, count=1)
        return inner.strip()
    return s

def _extract_text_from_candidates(data: dict) -> str:
    """candidates[*].content.parts[*].text 를 모아 하나의 문자열로."""
    for cand in data.get("candidates", []):
        parts = cand.get("content", {}).get("parts", [])
        texts = []
        for p in parts:
            if isinstance(p, dict) and p.get("text"):
                texts.append(str(p["text"]))
        if texts:
            return "".join(texts)
    return ""

# ── Gemini v1 호출 ────────────────────────────────────────────────────────────
def _gemini_http_generate_v1(user_text: str, model: str) -> str:
    if not API_KEY:
        raise RuntimeError("GEMINI_API_KEY가 없습니다.")
    if model.startswith("models/"):
        model = model.split("/", 1)[1]

    url = f"https://generativelanguage.googleapis.com/v1/models/{model}:generateContent"
    headers = {
        "x-goog-api-key": API_KEY,
        "Content-Type": "application/json",
    }
    body = {
        "contents": [
            {"role": "user", "parts": [{"text": f"{SYSTEM_PROMPT}\n\n{JSON_INSTRUCT}\n\n{user_text}"}]}
        ],
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 1024},
    }

    r = requests.post(url, headers=headers, json=body, timeout=60)
    r.raise_for_status()
    data = r.json()

    # 안전/차단 여부
    pf = data.get("promptFeedback", {})
    if pf.get("blockReason"):
        raise RuntimeError(f"Gemini blocked: {pf.get('blockReason')}")

    text = _extract_text_from_candidates(data)
    text = _unwrap_code_fence(text)
    if not text.strip():
        raise RuntimeError("Gemini returned empty text")
    return text

# ── 퍼블릭 함수 ────────────────────────────────────────────────────────────────
def generate_announcements_gemini_legacy(
    title: str,
    date: datetime,
    location: str,
    summary: str = "",
    tags: Optional[List[str]] = None,
    count: int = 4,
    category: Optional[str] = None,
) -> List[str]:
    """
    Gemini(v1)로 공지문 N개를 생성해 options 배열로 반환.
    - 성공: 길이 3~5의 자연어 공지 문자열 리스트
    - 실패: RuntimeError 예외 (라우터에서 캐치해 템플릿 폴백/오류 응답)
    """
    # 1) 프롬프트 구성
    user_prompt = _build_user_prompt(title, date, location, summary, tags, count, category)

    # 2) LLM 호출 (실패 시 RuntimeError)
    raw = _gemini_http_generate_v1(user_prompt, MODEL)

    # 3) JSON 파싱 (깨진 출력 보정)
    s = _unwrap_code_fence(raw)
    try:
        obj = json.loads(s)
    except Exception:
        m = re.search(r"\{[\s\S]*\}", s)  # 가장 바깥 JSON 덩어리 추출 시도
        if not m:
            raise RuntimeError("LLM text is not valid JSON")
        obj = json.loads(m.group(0))

    # 4) options 정리
    wanted = max(3, min(5, count))
    options = [str(x).strip() for x in obj.get("options", []) if str(x).strip()]
    if not options:
        raise RuntimeError("LLM JSON has no options")
    return options[:wanted]
