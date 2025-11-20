# services/notice_llm.py
"""
Gemini 기반 공지문 생성 모듈

- 엔드포인트 자동 선택:
  * gemini-2.*  → v1beta /models/{model}:generateContent
  * gemini-1.5* → v1     /models/{model}:generateContent
- 429/5xx → 백오프 재시도 후 모델 폴백(2.5 → 2.0 → 1.5)
- 출력은 반드시 {"options":[...]} JSON 문자열
"""

import os
import re
import json
import time
import random
import base64
import requests
from requests import HTTPError
from datetime import datetime
from typing import List, Optional, Tuple

# 안전장치(중복 로드는 무해)
try:
    from dotenv import load_dotenv, find_dotenv
    load_dotenv(find_dotenv(), override=False)
except Exception:
    pass

# ── 프롬프트 ───────────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """
당신은 카카오톡 채팅방에 올릴 공지 메시지를 깔끔하고 보기 좋게 만들어주는 한국어 공지문 전문 작성가이다.

[역할]
- 동아리, 학과, 프로젝트 팀, 스터디, 연구실 등 일반적인 단체 카카오톡 방에 올리는 공지를 작성한다.
- 처음 보는 사람도 상황과 일정, 장소를 이해할 수 있을 만큼 충분히 설명한다.
- 존댓말을 사용하고, 과장되거나 광고 같은 표현은 피한다.
- 맞춤법과 띄어쓰기를 최대한 정확히 지킨다.

[예시 공지 형식]
아래 예시는 이상적인 공지 형식이다. 새로운 공지를 생성할 때, 이 예시의 구조와 길이, 말투를 최대한 비슷하게 따라 하라.

📢 [공지] 11/10 자율주행 주차 테스트 결과 안내

안녕하세요, AIMLab 자율주행 팀입니다.
11월 10일(월) 캠퍼스 P3 주차장에서 자율주행 주차 기능 정기 테스트를 진행하여, 신규 시나리오의 동작을 점검했습니다.

🚗 테스트 개요
- 일시: 2025년 11월 10일(월) 14:00 ~ 17:00
- 장소: 캠퍼스 P3 실외 주차장(동쪽 구역)
- 대상 기능: 후진 주차, 장애물 회피, 빈 슬롯 재탐색 시나리오
- 테스트 차량: AIMLab 자율주행 플랫폼 1호기

🧪 주요 테스트 결과
- 후진 주차 시나리오에서 주차 성공률이 기존 대비 향상되었으며, 주차 구역 진입 속도와 궤적 안정성이 전반적으로 안정적이었습니다.
- 주차 구역 주변의 콘 및 임의 차량에 대한 장애물 감지와 정지 로직이 정상적으로 동작하는 것을 확인했습니다.
- 빈 슬롯 재탐색 기능이 실제 주차 환경에서도 의도한 대로 동작하여, 잘못된 슬롯 선택 시 재계획이 원활하게 수행되었습니다.

🔧 발견된 이슈 및 후속 조치
- 좁은 공간에서 급격한 조향이 발생할 때, 순간적으로 속도가 과도하게 줄어드는 구간이 일부 관찰되었습니다.
- 해당 구간에 대한 로그는 수집이 완료되었으며, 제어 파라미터 튜닝을 통해 보정 작업을 진행할 예정입니다.
- 수정 사항이 반영되면, 차기 테스트 일정과 함께 릴리즈 노트 형식으로 다시 안내드리겠습니다.

📌 협조 요청 사항
- 테스트 영상 및 로그를 확인하시다가 추가로 의심되는 동작이나 개선 아이디어가 있을 경우, 이슈 트래커에 등록해 주시면 감사하겠습니다.
- 차기 테스트에 참관을 희망하시는 분은 일정 조율을 위해 팀 채널에 댓글로 남겨 주시기 바랍니다.

❓ 문의
- 담당자: 예시 담당자 이름
- 문의 채널: 카카오톡 단체방 또는 이메일

[작성 규칙]
- 위 예시처럼, 공지문은 최소 3개 이상의 섹션(예: 일정 안내, 주요 내용, 협조/문의)을 포함해야 한다.
- 각 섹션의 제목 앞에는 섹션의 성격에 어울리는 이모지를 직접 골라 붙인다.
  - 예) 📅 일정 안내, 📍 장소 안내, 📌 진행 내용, ⚠️ 주의 사항, 🙏 협조 요청, ❓ 문의
- 공지문 하나당 최소 8줄 이상, 가능하면 10줄 이상이 되도록 충분히 작성한다.
- 첫 줄은 항상 "📢 [공지] {공지 제목}" 형식을 사용한다.
- 두 번째 줄에는 간단한 인사말을 한 줄로 작성한다.
- 날짜, 시간, 장소, 중요한 조건은 문장 안에 분명하게 드러나야 한다.
- 입력으로 해시태그가 주어진 경우, 공지 마지막 줄에 `#tag1 #tag2` 형식으로 공백으로 구분해 배치한다.
"""


JSON_INSTRUCT = (
    '다음 제약을 엄격히 지켜서 JSON만 출력해라.\n'
    '- 형식: {"options":["공지문1","공지문2","공지문3","공지문4"]}\n'
    '- 각 공지문은 위 예시와 비슷한 형식의 멀티라인 공지여야 한다.\n'
    '- 각 공지문은 최소 8줄 이상, 가능하면 10줄 이상이 되도록 작성한다.\n'
    '- 각 공지문에는 반드시 다음 요소들이 포함되어야 한다:\n'
    '  * 첫 줄: 📢 [공지] ... 형식의 제목\n'
    '  * 인사말 1줄\n'
    '  * 최소 3개 이상의 섹션(예: 일정 안내, 주요 내용, 협조/주의 사항, 문의)\n'
    '  * 섹션 제목 앞의 이모지(예: 📅, 📌, ⚠️, 🙏, ❓ 등)\n'
    '- 각 공지문은 카카오톡 채팅방에 그대로 붙여넣어도 보기 좋은 완성된 공지여야 한다.\n'
    '- 설명/코드펜스/JSON 바깥 텍스트는 절대 출력하지 마라.'
)


# ── 환경 변수 ──────────────────────────────────────────────────────────────────
PREFERRED_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
FALLBACK_MODELS = [m for m in ["gemini-2.0-flash",
                               "gemini-1.5-flash"] if m != PREFERRED_MODEL]


def _get_api_key() -> str:
    return os.getenv("GEMINI_API_KEY", "")


def _get_max_tokens() -> int:
    try:
        return max(256, int(os.getenv("GEMINI_MAX_TOKENS", "2048")))
    except Exception:
        return 2048


def _get_retry_attempts() -> int:
    try:
        return max(0, int(os.getenv("GEMINI_RETRY_ATTEMPTS", "2")))
    except Exception:
        return 2


def _get_backoff_ms() -> int:
    try:
        return max(100, int(os.getenv("GEMINI_BACKOFF_MS", "500")))
    except Exception:
        return 500


def _is_v2_model(name: str) -> bool:
    n = name.split("/", 1)[1] if name.startswith("models/") else name
    return n.startswith("gemini-2")


def _safety_relax_enabled() -> bool:
    return os.getenv("GEMINI_RELAX_SAFETY", "0") in ("1", "true", "True")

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
        tag_line = " ".join(dict.fromkeys(norm))
    return (
        f"제목: {title}\n"
        f"일시: {date.strftime('%Y-%m-%d %H:%M')}\n"
        f"장소: {location}\n"
        f"요약: {summary or '(요약 없음)'}\n"
        f"카테고리: {category or '(없음)'}\n"
        f"요청 개수: {count}개\n"
        f"해시태그: {tag_line or '(없음)'}\n\n"
        "위 정보를 바탕으로 서로 다른 스타일의 공지문 여러 개를 생성하되, 응답은 options 배열 JSON만 출력."
    )


def _unwrap_code_fence(s: str) -> str:
    s = (s or "").strip()
    if s.startswith("```") and s.endswith("```"):
        inner = s[3:-3].strip()
        inner = re.sub(r"^(json|JSON)\n", "", inner, count=1)
        return inner.strip()
    return s


def _decode_inline_data(part: dict) -> str:
    inline = part.get("inlineData")
    if not isinstance(inline, dict):
        return ""
    data = inline.get("data", "")
    if not data:
        return ""
    try:
        return base64.b64decode(data).decode("utf-8", errors="ignore")
    except Exception:
        return ""


def _extract_payload_from_candidates(data: dict) -> Tuple[str, str]:
    """후보들에서 text/inlineData/code 등 가능한 모든 경로로 본문 추출."""
    texts: List[str] = []
    finish_reason = ""
    cands = data.get("candidates") or []
    for i, cand in enumerate(cands):
        if i == 0:
            finish_reason = str(cand.get("finishReason") or "")
        content = cand.get("content") or {}
        parts = content.get("parts") or []
        for p in parts:
            if p.get("text"):
                texts.append(str(p["text"]))
                continue
            t = _decode_inline_data(p)
            if t:
                texts.append(t)
                continue
            code = p.get("executableCode") or p.get("code")
            if isinstance(code, dict) and (code.get("code") or ""):
                texts.append(str(code["code"]))
                continue
    return "".join(texts).strip(), finish_reason


def _parse_llm_json(txt: str) -> dict:
    s = _unwrap_code_fence((txt or "").strip())
    try:
        obj = json.loads(s)
        if isinstance(obj, str):
            obj = json.loads(obj)
        return obj
    except Exception:
        pass
    m = re.search(r"\{[\s\S]*\}", s)
    if not m:
        raise RuntimeError("LLM text is not valid JSON")
    inner = m.group(0)
    obj = json.loads(inner)
    if isinstance(obj, str):
        obj = json.loads(obj)
    return obj

# ── Gemini 호출(Models API: /{base}/models/{model}:generateContent) ────────────


def _call_gemini(user_text: str, model: str, max_tokens: int, tighten: bool = False) -> dict:
    api_key = _get_api_key()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY가 없습니다.")

    name = model.split("/", 1)[1] if model.startswith("models/") else model
    base = "v1beta" if _is_v2_model(name) else "v1"
    url = f"https://generativelanguage.googleapis.com/{base}/models/{name}:generateContent"

    sys_text = SYSTEM_PROMPT + "\n\n" + JSON_INSTRUCT
    if tighten:
        sys_text += "\n(길이 제한을 엄격히 지켜라. JSON 외 텍스트 금지.)"

    headers = {"x-goog-api-key": api_key, "Content-Type": "application/json"}
    body = {
        # camelCase
        "systemInstruction": {"role": "system", "parts": [{"text": sys_text}]},
        "contents": [{"role": "user", "parts": [{"text": user_text}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": int(max_tokens),
            "candidateCount": 1,
        },
    }
    if _safety_relax_enabled():
        body["safetySettings"] = [
            {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
            {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
            {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
            {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
        ]

    r = requests.post(url, headers=headers, json=body, timeout=60)
    r.raise_for_status()
    return r.json()


def _gemini_http_generate_content(user_text: str, model: str) -> str:
    data = _call_gemini(
        user_text, model, max_tokens=_get_max_tokens(), tighten=False)

    pf = data.get("promptFeedback") or {}
    if pf.get("blockReason"):
        raise RuntimeError(f"Gemini blocked: {pf.get('blockReason')}")

    text, finish_reason = _extract_payload_from_candidates(data)
    if text:
        return text

    if str(finish_reason).upper() == "MAX_TOKENS":
        retry_tokens = min(max(_get_max_tokens() * 2, 1536), 4096)
        data2 = _call_gemini(
            user_text, model, max_tokens=retry_tokens, tighten=True)
        pf2 = data2.get("promptFeedback") or {}
        if pf2.get("blockReason"):
            raise RuntimeError(f"Gemini blocked: {pf2.get('blockReason')}")
        text2, finish_reason2 = _extract_payload_from_candidates(data2)
        if text2:
            return text2
        raise RuntimeError(
            f"Gemini returned empty text (finishReason={finish_reason2 or 'MAX_TOKENS'})")

    raise RuntimeError(
        f"Gemini returned empty text (finishReason={finish_reason or 'Unknown'})")

# ── 레이트 리밋/장애 대응: 재시도 + 모델 폴백 ───────────────────────────────────


def _sleep_backoff(attempt: int):
    base_ms = _get_backoff_ms()
    # 지수 백오프 + 지터
    delay = (base_ms / 1000.0) * (2 ** attempt) + random.uniform(0, 0.25)
    time.sleep(delay)


def _try_models_with_fallback(user_text: str) -> str:
    models_to_try = [PREFERRED_MODEL] + [m for m in FALLBACK_MODELS if m]
    last_err: Exception = RuntimeError("No attempt made")
    retries = _get_retry_attempts()

    for m in models_to_try:
        for attempt in range(retries + 1):
            try:
                return _gemini_http_generate_content(user_text, m)
            except HTTPError as e:
                code = getattr(e.response, "status_code", None)
                # 429(레이트 리밋) 또는 5xx(일시 장애)는 백오프 후 동일 모델 재시도
                if code == 429 or (code is not None and 500 <= code < 600):
                    last_err = e
                    if attempt < retries:
                        _sleep_backoff(attempt)
                        continue
                    # 재시도 다 소진 → 다음 모델로 폴백
                    break
                # 400/404 등 모델/엔드포인트 이슈 → 즉시 다음 모델로
                if code in (400, 404):
                    last_err = e
                    break
                last_err = e
                break
            except RuntimeError as e:
                # empty text / MAX_TOKENS 등은 같은 모델에서 재시도 가치 O
                msg = str(e)
                if ("empty text" in msg or "MAX_TOKENS" in msg) and attempt < retries:
                    _sleep_backoff(attempt)
                    last_err = e
                    continue
                last_err = e
                break
        # 다음 모델로 이동
    raise last_err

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
    공지문 N개를 생성하여 문자열 리스트로 반환.
    상위 라우터에서 RuntimeError를 캐치해 템플릿 폴백/오류 응답 처리.
    """
    user_prompt = _build_user_prompt(
        title, date, location, summary, tags, count, category)
    raw = _try_models_with_fallback(user_prompt)
    obj = _parse_llm_json(raw)

    wanted = max(3, min(5, count))
    options = [str(x).strip()
               for x in obj.get("options", []) if str(x).strip()]
    if not options:
        raise RuntimeError("LLM JSON has no options")
    return options[:wanted]
