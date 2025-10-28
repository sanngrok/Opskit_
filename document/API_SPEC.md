# 🔌 OpsKit API 명세서

**Base URL:** `http://localhost:8000/api`  
**Backend:** FastAPI (Python)  
**Version:** v1.0

---

## 📋 목차

1. [공지 생성 API](#1-공지-생성-api)
2. [일정 관리 API](#2-일정-관리-api)
3. [통계 분석 API](#3-통계-분석-api)
4. [템플릿 관리 API](#4-템플릿-관리-api)

---

## 1. 공지 생성 API

### 1.1 공지문 자동 생성

**POST** `/api/notice/generate`

카카오톡 공지문을 자동으로 3~5개 생성합니다.

#### Request Body

```json
{
  "title": "정기 회의",
  "date": "2024-01-15T14:00:00",
  "location": "본관 3층 회의실",
  "summary": "2024년 1분기 계획 논의",
  "tags": ["회의", "필수참석"],
  "template_id": 1,
  "count": 3
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| title | string | ✅ | 행사/공지 제목 |
| date | datetime | ✅ | 일시 (ISO 8601) |
| location | string | ✅ | 장소 |
| summary | string | ✅ | 간단한 요약 |
| tags | array | ❌ | 해시태그 배열 |
| template_id | int | ❌ | 템플릿 ID (기본값: 1) |
| count | int | ❌ | 생성 개수 (기본값: 3, 최대: 5) |

#### Response 200

```json
{
  "status": "success",
  "data": {
    "notices": [
      {
        "id": "hash_abc123",
        "text": "📢 정기 회의 안내\n\n일시: 2024년 1월 15일 (월) 오후 2시\n장소: 본관 3층 회의실\n\n2024년 1분기 계획을 논의합니다.\n\n#회의 #필수참석",
        "created_at": "2024-01-10T10:30:00"
      },
      {
        "id": "hash_def456",
        "text": "안녕하세요!\n\n다음 주 월요일 오후 2시에 본관 3층 회의실에서 정기 회의가 있습니다...",
        "created_at": "2024-01-10T10:30:01"
      },
      {
        "id": "hash_ghi789",
        "text": "🗓 1월 15일 정기 회의 공지\n\n2024년 새해를 맞아...",
        "created_at": "2024-01-10T10:30:02"
      }
    ],
    "total": 3
  }
}
```

#### Response 400

```json
{
  "status": "error",
  "message": "필수 필드가 누락되었습니다.",
  "errors": {
    "title": "제목을 입력해주세요."
  }
}
```

---

### 1.2 공지문 재생성

**POST** `/api/notice/regenerate`

기존 결과에서 특정 공지문을 새로 생성합니다.

#### Request Body

```json
{
  "exclude_ids": ["hash_abc123"],
  "title": "정기 회의",
  "date": "2024-01-15T14:00:00",
  "location": "본관 3층 회의실",
  "summary": "2024년 1분기 계획 논의",
  "tags": ["회의", "필수참석"],
  "template_id": 1
}
```

#### Response 200

```json
{
  "status": "success",
  "data": {
    "notice": {
      "id": "hash_new123",
      "text": "새로운 공지문 내용...",
      "created_at": "2024-01-10T10:35:00"
    }
  }
}
```

---

## 2. 일정 관리 API

### 2.1 일정 목록 조회

**GET** `/api/events?start=2024-01-01&end=2024-01-31`

특정 기간의 일정을 조회합니다.

#### Query Parameters

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| start | date | ✅ | 시작일 (YYYY-MM-DD) |
| end | date | ✅ | 종료일 (YYYY-MM-DD) |

#### Response 200

```json
{
  "status": "success",
  "data": {
    "events": [
      {
        "id": 1,
        "title": "정기 회의",
        "start": "2024-01-15T14:00:00",
        "end": "2024-01-15T16:00:00",
        "location": "본관 3층 회의실",
        "tags": ["회의", "필수참석"],
        "created_at": "2024-01-10T10:00:00"
      }
    ],
    "total": 1
  }
}
```

---

### 2.2 일정 생성

**POST** `/api/events`

새로운 일정을 등록합니다.

#### Request Body

```json
{
  "title": "정기 회의",
  "start": "2024-01-15T14:00:00",
  "end": "2024-01-15T16:00:00",
  "location": "본관 3층 회의실",
  "description": "2024년 1분기 계획 논의",
  "tags": ["회의", "필수참석"]
}
```

#### Response 201

```json
{
  "status": "success",
  "data": {
    "event": {
      "id": 1,
      "title": "정기 회의",
      "start": "2024-01-15T14:00:00",
      "end": "2024-01-15T16:00:00",
      "location": "본관 3층 회의실",
      "description": "2024년 1분기 계획 논의",
      "tags": ["회의", "필수참석"],
      "created_at": "2024-01-10T10:00:00"
    }
  }
}
```

---

### 2.3 일정 수정

**PUT** `/api/events/{event_id}`

기존 일정을 수정합니다.

#### Request Body

```json
{
  "title": "정기 회의 (변경)",
  "start": "2024-01-15T15:00:00",
  "end": "2024-01-15T17:00:00"
}
```

#### Response 200

```json
{
  "status": "success",
  "data": {
    "event": {
      "id": 1,
      "title": "정기 회의 (변경)",
      "start": "2024-01-15T15:00:00",
      "end": "2024-01-15T17:00:00",
      "updated_at": "2024-01-10T11:00:00"
    }
  }
}
```

---

### 2.4 일정 삭제

**DELETE** `/api/events/{event_id}`

일정을 삭제합니다.

#### Response 200

```json
{
  "status": "success",
  "message": "일정이 삭제되었습니다."
}
```

---

### 2.5 Google Calendar 링크 생성

**POST** `/api/events/{event_id}/google-link`

Google Calendar에 추가할 수 있는 링크를 생성합니다.

#### Response 200

```json
{
  "status": "success",
  "data": {
    "google_calendar_url": "https://calendar.google.com/calendar/render?action=TEMPLATE&text=..."
  }
}
```

---

## 3. 통계 분석 API

### 3.1 CSV 통계 분석

**POST** `/api/stats/analyze`

초대 명단과 응답 CSV를 업로드하여 참석 통계를 생성합니다.

#### Request (Multipart Form Data)

