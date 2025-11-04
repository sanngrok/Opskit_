from __future__ import annotations
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel
from openai import OpenAI
from core.settings import OPENAI_API_KEY, OPENAI_MODEL

client = OpenAI(api_key=OPENAI_API_KEY)

# --- Structured Outputs 스키마 ---


class NoticeItem(BaseModel):
    text: str


class NoticeBundle(BaseModel):
    options: List[NoticeItem]


SYSTEM_PROMPT = """\
너는 한국어 공지문 전문 작성가다.
요청 정보를 바탕으로 자연스럽고 명확한 공지문을 작성한다.
규칙:
- 공지문마다 날짜/시간과 장소가 분명히 드러나야 한다.
- 존댓말, 간결, 과장 금지, 맞춤법 준수.
- 불필요한 기호/이모지는 쓰지 않는다(요청 시에만).
- 해시태그가 주어지면 문장의 마지막 줄에 공백으로 구분해 한 줄로 배치한다.
"""


def build_user_prompt(
    title: str,
    date: datetime,
    location: str,
    summary: str,
    tags: Optional[List[str]],
    count: int,
    category: Optional[str] = None,
) -> str:
    tag_line = ""
    if tags:
        norm = ["#" + t.lower().lstrip("#") for t in tags if t.strip()]
        tag_line = " ".join(sorted(set(norm)))
    lines = [
        f"제목: {title}",
        f"일시: {date.strftime('%Y-%m-%d %H:%M')}",
        f"장소: {location}",
        f"요약: {summary or '(요약 없음)'}",
        f"카테고리: {category or '(지정 없음)'}",
        f"요청 개수: {max(3, min(5, count))}개",
        f"해시태그: {tag_line}" if tag_line else "해시태그: (없음)",
        "",
        "출력 형식: 공지문 본문 문장만. 머리말/접두 태그 없이.",
    ]
    return "\n".join(lines)


def generate_announcements_llm(
    title: str,
    date: datetime,
    location: str,
    summary: str = "",
    tags: Optional[List[str]] = None,
    count: int = 4,
    category: Optional[str] = None,
) -> List[str]:
    """
    OpenAI Responses API + Structured Outputs 로 정확히 count개 반환.
    실패 시 예외를 던진다.
    """
    if not OPENAI_API_KEY:
        raise RuntimeError("OPENAI_API_KEY 가 설정되어 있지 않습니다.")

    user_prompt = build_user_prompt(
        title, date, location, summary, tags, count, category)

    # Structured Outputs: 모델이 지정한 JSON 스키마에 맞춰서만 응답하도록 강제
    # (Python SDK v1의 responses.parse 사용)
    # 참고: Structured Outputs / Responses API 가이드. :contentReference[oaicite:3]{index=3}
    resp = client.responses.parse(
        model=OPENAI_MODEL,
        input=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        response_format=NoticeBundle,   # <= Pydantic 모델로 파싱
        temperature=0.7,
        max_output_tokens=1200,
    )

    # resp.output_parsed 에 Pydantic 객체로 파싱됨
    parsed: NoticeBundle = resp.output_parsed  # type: ignore
    options = [o.text.strip() for o in parsed.options][: max(3, min(5, count))]
    return options
