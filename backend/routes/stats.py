from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel
from typing import Any, Dict, List, Optional
import csv
from io import StringIO
from datetime import datetime
import json
from fastapi.responses import PlainTextResponse, JSONResponse

router = APIRouter()

class ExportRequest(BaseModel):
    format: str  # "csv" or "json"
    data: Any

def _decode_csv(file_bytes: bytes) -> List[Dict[str, str]]:
    text = file_bytes.decode("utf-8-sig", errors="ignore")
    reader = csv.DictReader(StringIO(text))
    return [ {k.strip(): (v.strip() if isinstance(v, str) else v) for k, v in row.items()} for row in reader ]

def _parse_dt(value: str) -> Optional[datetime]:
    if not value:
        return None
    # 시도: ISO, 공백 포함 형식 등
    for fmt in ("%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M:%S", "%Y/%m/%d %H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(value.strip(), fmt)
        except ValueError:
            continue
    try:
        return datetime.fromisoformat(value.strip())
    except Exception:
        return None

def _map_status(attend_value: str) -> Optional[str]:
    if attend_value is None:
        return None
    v = attend_value.strip().lower()
    truthy = {"예", "y", "yes", "true", "참석", "ok", "o"}
    falsy = {"아니오", "n", "no", "false", "불참", "x"}
    if v in truthy:
        return "attending"
    if v in falsy:
        return "not_attending"
    return None

@router.post("/analyze")
async def analyze_stats(
    invite_list: UploadFile = File(...),
    response_list: UploadFile = File(...)
):
    """CSV 통계 분석: 최신 응답 우선, 이메일 정규화, 외부자 집계 포함"""
    try:
        invite_rows = _decode_csv(await invite_list.read())
        response_rows = _decode_csv(await response_list.read())
    except Exception:
        raise HTTPException(status_code=400, detail="CSV 파싱에 실패했습니다. 파일 형식을 확인해주세요.")

    # 1) 명단 로드(email, name, role)
    invites: Dict[str, Dict[str, Optional[str]]] = {}
    for r in invite_rows:
        email = (r.get("email") or "").strip().lower()
        if not email:
            continue
        invites[email] = {
            "name": r.get("name") or "",
            "role": r.get("role") or ""
        }

    # 2) 응답 로드(latest-wins)
    responses_latest: Dict[str, Dict[str, Any]] = {}
    for r in response_rows:
        email = (r.get("email") or "").strip().lower()
        if not email:
            continue
        ts = _parse_dt(r.get("timestamp") or "")
        attend = _map_status(r.get("attend") or "")
        role_resp = (r.get("role") or "").strip()
        prev = responses_latest.get(email)
        if prev is None or (ts and prev.get("timestamp") and ts > prev["timestamp"]) or (prev and prev.get("timestamp") is None and ts):
            responses_latest[email] = {
                "timestamp": ts,
                "attend": attend,
                "role_from_response": role_resp
            }

    # 3) 집계
    total_invited = len(invites)
    attending = 0
    not_attending = 0
    no_response = 0

    by_role: Dict[str, Dict[str, int]] = {}  # role -> {invited, attending, not_attending, no_response}

    details: List[Dict[str, Any]] = []

    # Invited members
    for email, info in invites.items():
        resp = responses_latest.get(email)
        role = (resp.get("role_from_response").strip() if resp and resp.get("role_from_response") else (info.get("role") or "other")).strip() or "other"
        status = "no_response"
        responded_at = None
        if resp and resp.get("attend"):
            status = resp["attend"]
            responded_at = resp["timestamp"].isoformat() if resp.get("timestamp") else None

        # 카운트
        if status == "attending":
            attending += 1
        elif status == "not_attending":
            not_attending += 1
        else:
            no_response += 1

        # by_role
        if role not in by_role:
            by_role[role] = {"invited": 0, "attending": 0, "not_attending": 0, "no_response": 0}
        by_role[role]["invited"] += 1
        by_role[role][status] += 1

        details.append({
            "email": email,
            "name": info.get("name") or "",
            "role": role,
            "status": status,
            "responded_at": responded_at,
            "is_external": False
        })

    # External responders (responses not in invite list)
    external = 0
    for email, resp in responses_latest.items():
        if email in invites:
            continue
        external += 1
        role = (resp.get("role_from_response") or "other") or "other"
        status = resp.get("attend") or "attending"  # 응답이 있으므로 attending/not_attending 둘 중 하나, 매핑 실패 시 attending으로 처리
        responded_at = resp.get("timestamp").isoformat() if resp.get("timestamp") else None
        details.append({
            "email": email,
            "name": "",
            "role": role,
            "status": status,
            "responded_at": responded_at,
            "is_external": True
        })

    total_responded = attending + not_attending  # 명단 내 응답
    response_rate = round((total_responded / total_invited) * 100, 1) if total_invited else 0.0
    attendance_rate = round((attending / total_invited) * 100, 1) if total_invited else 0.0

    return {
        "status": "success",
        "data": {
            "summary": {
                "total_invited": total_invited,
                "total_responded": total_responded,
                "attending": attending,
                "not_attending": not_attending,
                "no_response": no_response,
                "external": external,
                "response_rate": response_rate,
                "attendance_rate": attendance_rate
            },
            "by_role": by_role,
            "details": details
        }
    }

@router.post("/export")
async def export_stats(request: ExportRequest):
    """통계 내보내기: format=csv|json, data는 analyze 결과(data 루트) 구조"""
    fmt = (request.format or "").lower()
    data = request.data or {}

    if fmt == "json":
        return JSONResponse(content=data)

    if fmt != "csv":
        raise HTTPException(status_code=400, detail="format은 'csv' 또는 'json'이어야 합니다.")

    # details 기반 CSV 생성
    details = data.get("details", [])
    output = StringIO()
    fieldnames = ["email", "name", "role", "status", "responded_at", "is_external"]
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    for row in details:
        writer.writerow({
            "email": row.get("email", ""),
            "name": row.get("name", ""),
            "role": row.get("role", ""),
            "status": row.get("status", ""),
            "responded_at": row.get("responded_at", ""),
            "is_external": row.get("is_external", False),
        })

    csv_text = output.getvalue()
    filename = f"stats_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    return PlainTextResponse(
        content=csv_text,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        }
    )
