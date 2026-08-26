# Backend API Guide

## 프로젝트 개요

Post(게시글)과 Comment(댓글) 기능을 제공하는 Express.js 기반의 RESTful API 서버입니다.

## 서버 실행

```bash
node backend.js
```

서버는 포트 3000에서 실행되며, 로그는 콘솔에 출력됩니다.

## API 엔드포인트

### 1. POST 관련 API

#### 1.1 게시글 목록 조회
- **Method**: GET
- **URL**: `/api/posts`
- **Query Parameters**:
  - `page`: 페이지 번호 (기본값: 1)
  - `limit`: 한 페이지당 항목 수 (기본값: 10)
- **Response**: 
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "첫 번째 게시글",
      "content": "내용입니다",
      "author": "John",
      "createdAt": "2026-08-19T10:30:00.000Z",
      "updatedAt": "2026-08-19T10:30:00.000Z",
      "comments": []
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

#### 1.2 게시글 상세 조회
- **Method**: GET
- **URL**: `/api/posts/:id`
- **Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "첫 번째 게시글",
    "content": "내용입니다",
    "author": "John",
    "createdAt": "2026-08-19T10:30:00.000Z",
    "updatedAt": "2026-08-19T10:30:00.000Z",
    "comments": [
      {
        "id": 1,
        "content": "좋은 글이네요",
        "author": "Jane",
        "postId": 1,
        "createdAt": "2026-08-19T10:35:00.000Z",
        "updatedAt": "2026-08-19T10:35:00.000Z"
      }
    ]
  }
}
```

#### 1.3 게시글 작성
- **Method**: POST
- **URL**: `/api/posts`
- **Request Body**:
```json
{
  "title": "새로운 게시글",
  "content": "게시글 내용입니다",
  "author": "작성자명"
}
```
- **Validation**:
  - `title`: 필수, 1자 이상 255자 이하
  - `content`: 필수, 최소 1자 이상
  - `author`: 필수, 1자 이상 100자 이하
- **Response**: 201 Created
```json
{
  "success": true,
  "data": {
    "id": 6,
    "title": "새로운 게시글",
    "content": "게시글 내용입니다",
    "author": "작성자명",
    "createdAt": "2026-08-19T10:40:00.000Z",
    "updatedAt": "2026-08-19T10:40:00.000Z",
    "comments": []
  }
}
```

#### 1.4 게시글 수정
- **Method**: PUT
- **URL**: `/api/posts/:id`
- **Request Body**:
```json
{
  "title": "수정된 제목",
  "content": "수정된 내용"
}
```
- **Validation**:
  - `title`: 필수, 1자 이상 255자 이하
  - `content`: 필수, 최소 1자 이상
- **Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "수정된 제목",
    "content": "수정된 내용",
    "author": "John",
    "createdAt": "2026-08-19T10:30:00.000Z",
    "updatedAt": "2026-08-19T10:45:00.000Z",
    "comments": []
  }
}
```

#### 1.5 게시글 삭제
- **Method**: DELETE
- **URL**: `/api/posts/:id`
- **Response**:
```json
{
  "success": true,
  "data": {
    "message": "게시글이 삭제되었습니다.",
    "id": 1
  }
}
```
- **Note**: 게시글 삭제 시 해당 게시글의 모든 댓글도 자동 삭제됩니다 (Cascade Delete).

### 2. Comment 관련 API

#### 2.1 게시글의 댓글 조회
- **Method**: GET
- **URL**: `/api/posts/:id/comments`
- **Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "content": "좋은 글이네요",
      "author": "Jane",
      "postId": 1,
      "createdAt": "2026-08-19T10:35:00.000Z",
      "updatedAt": "2026-08-19T10:35:00.000Z"
    }
  ]
}
```

#### 2.2 댓글 작성
- **Method**: POST
- **URL**: `/api/posts/:id/comments`
- **Request Body**:
```json
{
  "content": "댓글 내용",
  "author": "댓글 작성자"
}
```
- **Validation**:
  - `content`: 필수, 최소 1자 이상
  - `author`: 필수, 1자 이상 100자 이하
- **Response**: 201 Created
```json
{
  "success": true,
  "data": {
    "id": 2,
    "content": "댓글 내용",
    "author": "댓글 작성자",
    "postId": 1,
    "createdAt": "2026-08-19T10:50:00.000Z",
    "updatedAt": "2026-08-19T10:50:00.000Z"
  }
}
```

#### 2.3 댓글 삭제
- **Method**: DELETE
- **URL**: `/api/comments/:id`
- **Response**:
```json
{
  "success": true,
  "data": {
    "message": "댓글이 삭제되었습니다.",
    "id": 1
  }
}
```

### 3. Health Check

#### Health Check
- **Method**: GET
- **URL**: `/health`
- **Response**:
```json
{
  "status": "ok"
}
```

## 에러 응답

### 400 Bad Request
```json
{
  "success": false,
  "error": "title, content, author는 필수입니다."
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "게시글을 찾을 수 없습니다."
}
```

### 500 Server Error
```json
{
  "success": false,
  "error": "게시글 작성 실패"
}
```

## cURL을 사용한 테스트 예시

### 게시글 작성
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "첫 번째 게시글",
    "content": "이것은 테스트 게시글입니다.",
    "author": "John Doe"
  }'
```

### 게시글 목록 조회 (페이지 1, 10개)
```bash
curl http://localhost:3000/api/posts?page=1&limit=10
```

### 게시글 상세 조회
```bash
curl http://localhost:3000/api/posts/1
```

### 게시글 수정
```bash
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "수정된 제목",
    "content": "수정된 내용입니다."
  }'
```

### 댓글 작성
```bash
curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{
    "content": "좋은 글이네요!",
    "author": "Jane Smith"
  }'
```

### 게시글의 댓글 조회
```bash
curl http://localhost:3000/api/posts/1/comments
```

### 댓글 삭제
```bash
curl -X DELETE http://localhost:3000/api/comments/1
```

### 게시글 삭제
```bash
curl -X DELETE http://localhost:3000/api/posts/1
```

## 주요 기능

### 1. 데이터 검증
- 모든 필수 필드 검증
- 문자열 길이 및 타입 검증
- 리소스 존재 여부 확인

### 2. 에러 처리
- HTTP 상태 코드 사용 (201, 400, 404, 500)
- 일관된 JSON 응답 형식
- 명확한 에러 메시지

### 3. 로깅
- 모든 요청 로깅 (타임스탠프, 메서드, 경로)
- 요청 바디 로깅
- 에러 로깅

### 4. CORS 설정
- localhost 기반 요청 허용
- 프론트엔드 테스트 환경과 호환

### 5. 페이징
- 게시글 목록 조회 시 페이징 지원
- 기본값: page=1, limit=10
- 전체 항목 수와 총 페이지 수 제공

### 6. 관계 데이터
- 게시글 조회 시 댓글 정보 포함
- Cascade 삭제 지원 (게시글 삭제 시 댓글 자동 삭제)

## 다음 단계

이 백엔드 API는 프론트엔드에서 호출되어 다음과 같은 기능을 제공합니다:
1. 게시글 생성, 조회, 수정, 삭제
2. 댓글 생성, 조회, 삭제
3. 페이징을 통한 효율적인 데이터 로드

프론트엔드에서는 이 API 엔드포인트들을 활용하여 사용자 인터페이스를 구현할 수 있습니다.
