# 🧭 OpsKit – 내부 운영 자동화 툴

> **Frontend:** React (JavaScript)
> **Backend:** FastAPI (Python)
> **Storage:** IndexedDB(Local) + CSV/JSON Export
> **Version:** v1.0 (Prototype)

---

## 📌 개요

**OpsKit**은 운영진(1~3명)을 위한 **로컬 전용 웹 도구**로,
공지문 자동 생성, 일정 관리, 참석 통계 기능을 **하나의 페이지**에서 통합 제공합니다.

> 목표: 복잡한 운영 업무(공지 작성, 일정 관리, 응답 집계)를 단일 브라우저 앱에서 자동화하고, 네트워크 없이도 동작 가능한 로컬 기반 운영 툴을 구축하는 것.

---

## 🧱 기술 스택

| 구분                   | 기술                                | 역할                 |
| -------------------- | --------------------------------- | ------------------ |
| **Frontend**         | React (JavaScript, Vite)          | SPA, UI 상태관리       |
| **Backend**          | FastAPI                           | 텍스트 생성·파일처리·로컬 API |
| **Local DB**         | Dexie.js (IndexedDB)              | 템플릿·이벤트·멤버 저장      |
| **UI/UX**            | Tiptap / Editor.js / FullCalendar | 에디터 및 캘린더          |
| **Parsing & Export** | Papa Parse / SheetJS              | CSV 파싱 및 내보내기      |
| **Charting**         | Chart.js                          | 응답 통계 시각화          |
| **Search**           | Fuse.js                           | 이름/이메일 빠른 검색       |
| **Date/Time**        | Day.js                            | 날짜 포맷 변환           |
| **Clipboard**        | clipboard.js                      | 복사 버튼 구현           |
| *(선택)*               | WebLLM / Ollama                   | LLM 기반 문안 생성       |

---

## 🎯 1. 핵심 기능 개요

| 기능코드 | 기능명            | 설명                                          | 담당 | 비고                   |
| ---- | -------------- | ------------------------------------------- | -- | -------------------- |
| F1   | **공지 글 자동 작성** | 제목·일시·장소·요약·해시태그 입력 → 카카오톡 공지 문안 3~5개 자동 생성 | 병재 | Ollama 사용            |
| F2   | **일정 캘린더**     | 월/주/일 보기, 드래그 이동, Google Calendar 링크 생성     | 소희 | FullCalendar         |
| F3   | **CSV 통계**     | 초대명단 + 응답 CSV 업로드 → 참석/불참/미응답 통계 + 차트       | 상록 | Chart.js, Papa Parse |

---


## ⚙️ 생성 로직

1. 카테고리별 템플릿 JSON 로드
2. 입력값 바인딩 및 문장 후처리 (공백/빈 줄 정규화)
3. 텍스트 해시 생성 → 중복 목록 비교
4. 부족 시 재시도 → 3~5개 확보
5. 재생성 요청 시 새로운 시드로 반복

---

## 🗂 데이터 스키마

```ts
Event {
  id, title, start, end?, location, tags[], createdAt
}
Template {
  id, name, bodyFormat, fields  // 프리셋 3종
}
Member {
  id, name, email, role         // 초대 명단
}
```

* 응답 CSV: 메모리 내 로드, 영구 저장 없음
* CSV 컬럼 규칙:

  * 명단: `email, name, role`
  * 응답: `timestamp, email, attend(예|아니오), role(optional)`

---

## 📊 화면 흐름 (단일 페이지)

| 화면         | 주요 구성             | 기능 요약                   |
| ---------- | ----------------- | ----------------------- |
| **공지 작성**  | 폼 + 프리셋 선택 + 결과카드 | 공지 자동 생성, 복사            |
| **캘린더**    | FullCalendar      | 이벤트 생성/수정/삭제 + 구글캘린더 링크 |
| **통계**     | CSV 업로드           | 참석 집계 + 차트 + 내보내기       |
| **데이터 관리** | 내보내기/가져오기         | IndexedDB 백업 및 복원       |

---

## 🧰 비기능 요구사항 (NFR)

| 항목        | 요구사항                              |
| --------- | --------------------------------- |
| **동작 환경** | 네트워크 없이 로컬 브라우저에서 작동              |
| **저장 방식** | IndexedDB (Dexie.js), CSV/JSON 백업 |
| **성능**    | 2,000행 CSV 이내 쾌적한 처리 속도           |
| **보안**    | 개인정보 최소화 (이름·이메일·역할만 저장)          |
| **확장성**   | LLM/Ollama 등 외부 연동 가능 구조          |
| **유지보수**  | React 컴포넌트 단위 모듈화, FastAPI 라우팅 분리 |

---

## 🪄 이후 확장 계획

* 반복 일정 관리 (rrule.js)
* 자연어 일정 표현 (cronstrue)
* QR 체크인 기능 (@zxing/browser)
* ICS 파일 다운로드
* 카카오톡 채널 자동 발송 (서버 구축 시)

---

## 📂 개발 구조 (초안)

```
ops-kit/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── utils/
│   └── index.html
├── backend/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   └── models/
└── README.md
```

---

## 🚀 실행 계획

| 단계  | 목표              | 주요 산출물         |
| --- | --------------- | -------------- |
| 1️⃣ | 프론트 기본 UI 구성    | 입력 폼, 탭, 결과 카드 |
| 2️⃣ | FastAPI 연동      | 텍스트 생성 API 연결  |
| 3️⃣ | CSV 통계 모듈 구현    | 업로드 + 차트 표시    |
| 4️⃣ | IndexedDB 저장 기능 | 프리셋 저장, 내보내기   |
| 5️⃣ | UI/UX 마감        | 복사·토스트·다크모드 등  |

---

원하신다면 이 README를 기반으로
📁 `README.md` + 📄 `requirements.txt` + ⚙️ `package.json` 초기 세트까지 자동 생성해드릴 수도 있습니다.

지금 바로 그 두 파일도 같이 만들어드릴까요?
