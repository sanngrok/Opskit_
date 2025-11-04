# backend/services/notice_generator.py
from __future__ import annotations
from dataclasses import dataclass
from datetime import datetime
from typing import Dict, Any, Optional
import hashlib
import random

# 템플릿 저장 위치: routes.templates 내부 리스트를 재사용
try:
    # 패키지 상대 import (권장)
    from routes.templates import templates_db  # type: ignore
except Exception:
    # 절대 import fallback (실행 환경에 따라)
    from routes import templates  # type: ignore
    templates_db = getattr(templates, "templates_db", [])

_DATE_FMT = "%Y-%m-%d %H:%M"


@dataclass
class NoticeInput:
    title: str
    date: datetime
    location: str
    summary: str = ""
    tags: Optional[list[str]] = None
    template_id: Optional[int] = 1


def _pick_template(template_id: Optional[int]) -> Dict[str, Any]:
    if not templates_db:
        # 최소 안전 가드
        return {
            "id": 0,
            "name": "기본 템플릿",
            "category": "default",
            "fields": ["title", "date", "location", "summary", "tags"],
            "sample": "{title} 안내\n\n일시: {date}\n장소: {location}\n\n{summary}",
        }
    if template_id is None:
        return random.choice(templates_db)
    found = next((t for t in templates_db if t.get("id") == template_id), None)
    return found or templates_db[0]


def _safe_format(template: str, variables: Dict[str, Any]) -> str:
    # {키} 치환에서 누락 키가 있어도 터지지 않도록 안전 처리
    class SafeDict(dict):
        def __missing__(self, key):
            return "{" + key + "}"
    return template.format_map(SafeDict(variables))


def _hash_id(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]


def generate_notice_text(data: NoticeInput) -> Dict[str, str]:
    tpl = _pick_template(data.template_id)
    # 템플릿 소스: body_format > sample > fallback
    body = (
        tpl.get("body_format")
        or tpl.get("sample")
        or "{title} 안내\n\n일시: {date}\n장소: {location}\n\n{summary}"
    )
    date_str = data.date.strftime(_DATE_FMT)
    tags_str = ", ".join(data.tags or []) if data.tags else ""

    variables = {
        "title": data.title,
        "date": date_str,
        "location": data.location,
        "summary": data.summary,
        "tags": tags_str,
        # 확장 필드(요구/기능 정의서 반영 여지)
        "weekday": data.date.strftime("%a"),
        "yyyy": data.date.strftime("%Y"),
        "mm": data.date.strftime("%m"),
        "dd": data.date.strftime("%d"),
    }
    text = _safe_format(body, variables).strip()

    # 다양한 어투/머리말 미세 변주(필요 시 확장)
    variants = [
        text,
        f"[안내] {text}",
        f"{data.title}\n\n{data.summary}\n\n일시: {date_str}\n장소: {data.location}",
    ]
    picked = random.choice(variants).strip()

    return {
        "id": _hash_id(picked + (tags_str or "")),
        "text": picked,
    }
