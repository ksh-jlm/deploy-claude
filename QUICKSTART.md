# Quick Start Guide

## 전제 조건

1. Node.js 설치 (v14 이상)
2. MySQL 서버 실행
3. 데이터베이스 초기화 완료

## 1단계: 의존성 설치

```bash
npm install
```

## 2단계: 환경 변수 설정

`.env` 파일 확인:
```
DATABASE_URL="mysql://hr:1234@localhost:3306/claude"
```

## 3단계: 데이터베이스 마이그레이션

```bash
npx prisma migrate deploy
```

## 4단계: 서버 실행

```bash
node backend.js
```

예상 출력:
```
Server running on port 3000
```

## 5단계: API 테스트

### 게시글 생성 테스트
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "안녕하세요",
    "content": "첫 번째 게시글입니다.",
    "author": "Kim"
  }'
```

### 게시글 목록 조회
```bash
curl http://localhost:3000/api/posts
```

### 건강 확인
```bash
curl http://localhost:3000/health
```

## 주요 엔드포인트

| Method | URL | 설명 |
|--------|-----|------|
| GET | `/api/posts` | 게시글 목록 조회 |
| POST | `/api/posts` | 게시글 작성 |
| GET | `/api/posts/:id` | 게시글 상세 조회 |
| PUT | `/api/posts/:id` | 게시글 수정 |
| DELETE | `/api/posts/:id` | 게시글 삭제 |
| GET | `/api/posts/:id/comments` | 댓글 조회 |
| POST | `/api/posts/:id/comments` | 댓글 작성 |
| DELETE | `/api/comments/:id` | 댓글 삭제 |
| GET | `/health` | 상태 확인 |

## 문제 해결

### 포트 이미 사용 중
```bash
# 다른 포트로 실행
PORT=3001 node backend.js
```

### 데이터베이스 연결 실패
1. MySQL 서버 실행 확인
2. .env의 DATABASE_URL 확인
3. 데이터베이스 존재 확인

### Prisma 에러
```bash
# Prisma 재생성
npx prisma generate
```

## 상세 정보

- API 엔드포인트: [API_GUIDE.md](./API_GUIDE.md)
- 구현 상세: [BACKEND_IMPLEMENTATION_SUMMARY.md](./BACKEND_IMPLEMENTATION_SUMMARY.md)
- 스키마 정의: [prisma/schema.prisma](./prisma/schema.prisma)
