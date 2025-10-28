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

### ⚠️ Remote에 이미 파일이 있는 경우 (현재 상황)

GitHub에 README.md 등이 이미 있을 때:

#### 방법 1: Pull 후 Merge (권장)

```bash
# 1. 원격 변경사항 가져오기
git pull origin main --allow-unrelated-histories

# 2. 충돌 해결 (있다면)
# README.md 등 충돌 파일 수정

# 3. 파일 추가
git add .

# 4. 커밋
git commit -m "Initial commit: 프로젝트 기본 구조 설정"

# 5. 푸시
git push -u origin main
```

#### 방법 2: Force Push (기존 내용 덮어쓰기 - 주의!)

```bash
# ⚠️ GitHub의 기존 내용이 삭제됩니다!
git push -u origin main --force
```

#### 방법 3: 새로 시작

```bash
# 1. 기존 원격 저장소 연결 제거
git remote remove origin

# 2. 다시 연결
git remote add origin https://github.com/yew0n12/OpsKit.git

# 3. Pull
git pull origin main --allow-unrelated-histories

# 4. 추가 및 커밋
git add .
git commit -m "Merge: 로컬 프로젝트와 GitHub 저장소 병합"

# 5. 푸시
git push -u origin main
```

---

## 🎯 빠른 해결 (현재 상황용)

```bash
# 터미널에서 실행
cd c:\Users\user\Desktop\OpsKit

# GitHub의 내용 가져오기
git pull origin main --allow-unrelated-histories

# 모든 파일 추가
git add .

# 커밋
git commit -m "Merge: 프로젝트 초기 설정 완료"

# 푸시
git push -u origin main
```

### 충돌 발생 시

만약 `document/Readme.md`와 GitHub의 `README.md`가 충돌한다면:

```bash
# 1. 충돌 파일 확인
git status

# 2. 수동으로 파일 수정하거나, 로컬 버전 사용
git checkout --ours document/Readme.md

# 또는 원격 버전 사용
git checkout --theirs README.md

# 3. 추가 및 커밋
git add .
git commit -m "Resolved merge conflicts"
git push -u origin main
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
