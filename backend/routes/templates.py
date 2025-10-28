from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()

class TemplateCreate(BaseModel):
    name: str
    category: str
    body_format: str
    fields: List[str]

# 임시 저장소
templates_db = [
    {
        "id": 1,
        "name": "공식 행사",
        "category": "event",
        "fields": ["title", "date", "location", "summary", "tags"],
        "sample": "📢 {title} 안내\n\n일시: {date}\n장소: {location}..."
    },
    {
        "id": 2,
        "name": "캐주얼 모임",
        "category": "casual",
        "fields": ["title", "date", "location"],
        "sample": "안녕하세요! {date}에 {location}에서..."
    }
]

@router.get("")
async def get_templates():
    """템플릿 목록 조회"""
    return {
        "status": "success",
        "data": {
            "templates": templates_db,
            "total": len(templates_db)
        }
    }

@router.post("")
async def create_template(template: TemplateCreate):
    """템플릿 생성"""
    new_template = {
        "id": len(templates_db) + 1,
        **template.dict()
    }
    templates_db.append(new_template)
    
    return {
        "status": "success",
        "data": {"template": new_template}
    }

@router.get("/{template_id}")
async def get_template(template_id: int):
    """특정 템플릿 조회"""
    template = next((t for t in templates_db if t["id"] == template_id), None)
    if not template:
        return {"status": "error", "message": "템플릿을 찾을 수 없습니다."}
    
    return {
        "status": "success",
        "data": {"template": template}
    }
