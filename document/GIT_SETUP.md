# 📦 Git 설정 및 업로드 가이드

## 🔧 초기 설정

### 1️⃣ Git 저장소 초기화

```bash
cd c:\Users\user\Desktop\OpsKit
git init
```

### 2️⃣ Remote 저장소 연결

```bash
git remote add origin https://github.com/yew0n12/OpsKit.git
```

### 3️⃣ 기본 브랜치 설정

```bash
git branch -M main
```

---

## 📤 코드 업로드

### 1️⃣ 파일 추가

```bash
# 모든 파일 추가
git add .

# 또는 특정 파일만 추가
git add frontend/
git add backend/
git add document/
git add .gitignore
```

### 2️⃣ 커밋

```bash
git commit -m "Initial commit: 프로젝트 기본 구조 설정"
```

### 3️⃣ 푸시

```bash
# 최초 푸시
git push -u origin main

# 이후 푸시
git push
```

---

## 🔄 일반적인 작업 흐름

### 코드 수정 후 업로드

```bash
# 1. 변경사항 확인
git status

# 2. 변경된 파일 추가
git add .

# 3. 커밋
git commit -m "feat: 공지 생성 API 구현"

# 4. 푸시
git push
```

### 커밋 메시지 컨벤션

```bash
# 새 기능
git commit -m "feat: 일정 캘린더 기능 추가"

# 버그 수정
git commit -m "fix: CSV 업로드 오류 수정"

# 문서 수정
git commit -m "docs: API 명세서 업데이트"

# 리팩토링
git commit -m "refactor: 공지 생성 로직 개선"

# 스타일 수정
git commit -m "style: 코드 포맷팅"

# 테스트
git commit -m "test: 통계 분석 테스트 추가"
```

---

## 🌿 브랜치 전략

### Feature 브랜치 생성

```bash
# 새 기능 개발
git checkout -b feature/notice-generator
git checkout -b feature/calendar
git checkout -b feature/statistics

# 작업 후
git add .
git commit -m "feat: 공지 자동 생성 기능 완료"
git push origin feature/notice-generator
```

### Main 브랜치로 병합

```bash
git checkout main
git merge feature/notice-generator
git push origin main
```

---

## 🔍 유용한 명령어

### 상태 확인

```bash
# 현재 상태
git status

# 변경 이력
git log --oneline

# 브랜치 목록
git branch -a

# Remote 저장소 확인
git remote -v
```

### 변경사항 되돌리기

```bash
# 마지막 커밋 취소 (파일 유지)
git reset --soft HEAD~1

# 특정 파일 변경사항 취소
git checkout -- filename

# 모든 변경사항 취소
git reset --hard HEAD
```

### Pull 받기

```bash
# 최신 코드 받기
git pull origin main
```

---

## 🚨 주의사항

### .gitignore 확인

다음 항목들이 절대 업로드되면 안 됩니다:

- ❌ `node_modules/` (프론트엔드 패키지)
- ❌ `venv/` (파이썬 가상환경)
- ❌ `.env` (환경 변수, API 키)
- ❌ `__pycache__/` (파이썬 캐시)
- ❌ `build/`, `dist/` (빌드 결과물)

### 이미 올라간 파일 제거

```bash
# Git 추적 제거 (파일은 유지)
git rm --cached -r node_modules/
git rm --cached -r venv/

# 커밋 후 푸시
git commit -m "chore: gitignore 적용"
git push
```

---

## 📋 체크리스트

초기 설정 완료 확인:

- [ ] `.gitignore` 파일 생성됨
- [ ] `git init` 실행
- [ ] Remote 저장소 연결 완료
- [ ] 첫 커밋 및 푸시 완료
- [ ] GitHub에서 파일 확인

---

## 🎯 빠른 시작

```bash
# 한 번에 실행
cd c:\Users\user\Desktop\OpsKit
git init
git remote add origin https://github.com/yew0n12/OpsKit.git
git branch -M main
git add .
git commit -m "Initial commit: OpsKit 프로젝트 초기 설정"
git push -u origin main
```

완료! 🎉
