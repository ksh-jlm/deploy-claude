# API Endpoint Reference

## Quick Reference Table

| # | Method | Endpoint | Purpose | Status |
|---|--------|----------|---------|--------|
| 1 | GET | `/api/posts` | 게시글 목록 조회 (페이징) | 200 |
| 2 | POST | `/api/posts` | 게시글 작성 | 201 |
| 3 | GET | `/api/posts/:id` | 게시글 상세 조회 | 200 |
| 4 | PUT | `/api/posts/:id` | 게시글 수정 | 200 |
| 5 | DELETE | `/api/posts/:id` | 게시글 삭제 | 200 |
| 6 | GET | `/api/posts/:id/comments` | 댓글 목록 조회 | 200 |
| 7 | POST | `/api/posts/:id/comments` | 댓글 작성 | 201 |
| 8 | DELETE | `/api/comments/:id` | 댓글 삭제 | 200 |
| 9 | GET | `/health` | 서버 상태 확인 | 200 |

## 상세 명세

### 1️⃣ GET /api/posts - 게시글 목록 조회

**URL Query Parameters:**
- `page` (number, optional): 페이지 번호, 기본값 1
- `limit` (number, optional): 한 페이지 항목 수, 기본값 10

**Example Request:**
```bash
curl "http://localhost:3000/api/posts?page=1&limit=10"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "첫 번째 게시글",
      "content": "내용...",
      "author": "John",
      "createdAt": "2026-08-19T10:30:00Z",
      "updatedAt": "2026-08-19T10:30:00Z",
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

---

### 2️⃣ POST /api/posts - 게시글 작성

**Request Body:**
```json
{
  "title": "게시글 제목",
  "content": "게시글 내용",
  "author": "작성자명"
}
```

**Validation Rules:**
- `title`: Required, 1-255 characters
- `content`: Required, minimum 1 character
- `author`: Required, 1-100 characters

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "안녕하세요",
    "content": "첫 게시글입니다.",
    "author": "Kim"
  }'
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 6,
    "title": "안녕하세요",
    "content": "첫 게시글입니다.",
    "author": "Kim",
    "createdAt": "2026-08-19T11:00:00Z",
    "updatedAt": "2026-08-19T11:00:00Z",
    "comments": []
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "title, content, author는 필수입니다."
}
```

---

### 3️⃣ GET /api/posts/:id - 게시글 상세 조회

**URL Parameters:**
- `id` (number, required): 게시글 ID

**Example Request:**
```bash
curl http://localhost:3000/api/posts/1
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "첫 번째 게시글",
    "content": "내용...",
    "author": "John",
    "createdAt": "2026-08-19T10:30:00Z",
    "updatedAt": "2026-08-19T10:30:00Z",
    "comments": [
      {
        "id": 1,
        "content": "좋은 글이네요",
        "author": "Jane",
        "postId": 1,
        "createdAt": "2026-08-19T10:35:00Z",
        "updatedAt": "2026-08-19T10:35:00Z"
      }
    ]
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "게시글을 찾을 수 없습니다."
}
```

---

### 4️⃣ PUT /api/posts/:id - 게시글 수정

**URL Parameters:**
- `id` (number, required): 게시글 ID

**Request Body:**
```json
{
  "title": "수정된 제목",
  "content": "수정된 내용"
}
```

**Validation Rules:**
- `title`: Required, 1-255 characters
- `content`: Required, minimum 1 character

**Example Request:**
```bash
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "수정된 제목",
    "content": "수정된 내용입니다."
  }'
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "수정된 제목",
    "content": "수정된 내용입니다.",
    "author": "John",
    "createdAt": "2026-08-19T10:30:00Z",
    "updatedAt": "2026-08-19T11:05:00Z",
    "comments": []
  }
}
```

---

### 5️⃣ DELETE /api/posts/:id - 게시글 삭제

**URL Parameters:**
- `id` (number, required): 게시글 ID

**Note:** 게시글 삭제 시 해당 게시글의 모든 댓글도 자동 삭제됩니다.

**Example Request:**
```bash
curl -X DELETE http://localhost:3000/api/posts/1
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "게시글이 삭제되었습니다.",
    "id": 1
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "게시글을 찾을 수 없습니다."
}
```

---

### 6️⃣ GET /api/posts/:id/comments - 댓글 목록 조회

**URL Parameters:**
- `id` (number, required): 게시글 ID

**Example Request:**
```bash
curl http://localhost:3000/api/posts/1/comments
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "content": "좋은 글이네요",
      "author": "Jane",
      "postId": 1,
      "createdAt": "2026-08-19T10:35:00Z",
      "updatedAt": "2026-08-19T10:35:00Z"
    }
  ]
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "게시글을 찾을 수 없습니다."
}
```

---

### 7️⃣ POST /api/posts/:id/comments - 댓글 작성

**URL Parameters:**
- `id` (number, required): 게시글 ID

**Request Body:**
```json
{
  "content": "댓글 내용",
  "author": "댓글 작성자"
}
```

**Validation Rules:**
- `content`: Required, minimum 1 character
- `author`: Required, 1-100 characters

**Example Request:**
```bash
curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{
    "content": "좋은 글입니다!",
    "author": "Lee"
  }'
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 2,
    "content": "좋은 글입니다!",
    "author": "Lee",
    "postId": 1,
    "createdAt": "2026-08-19T11:10:00Z",
    "updatedAt": "2026-08-19T11:10:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "content와 author는 필수입니다."
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "게시글을 찾을 수 없습니다."
}
```

---

### 8️⃣ DELETE /api/comments/:id - 댓글 삭제

**URL Parameters:**
- `id` (number, required): 댓글 ID

**Example Request:**
```bash
curl -X DELETE http://localhost:3000/api/comments/1
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "댓글이 삭제되었습니다.",
    "id": 1
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "댓글을 찾을 수 없습니다."
}
```

---

### 9️⃣ GET /health - 서버 상태 확인

**Example Request:**
```bash
curl http://localhost:3000/health
```

**Success Response (200):**
```json
{
  "status": "ok"
}
```

---

## HTTP Status Codes

| Code | Description | 사용 사례 |
|------|-------------|---------|
| 200 | OK | 요청 성공 (GET, PUT, DELETE) |
| 201 | Created | 리소스 생성 성공 (POST) |
| 400 | Bad Request | 유효하지 않은 입력 데이터 |
| 404 | Not Found | 리소스를 찾을 수 없음 |
| 500 | Server Error | 서버 에러 |

## Common Errors

### Missing Required Fields
```json
{
  "success": false,
  "error": "title, content, author는 필수입니다."
}
```

### Invalid Field Length
```json
{
  "success": false,
  "error": "제목은 1자 이상 255자 이하여야 합니다."
}
```

### Resource Not Found
```json
{
  "success": false,
  "error": "게시글을 찾을 수 없습니다."
}
```

### Server Error
```json
{
  "success": false,
  "error": "게시글 작성 실패"
}
```

## Response Format

모든 API 응답은 다음과 같은 형식입니다:

**Success:**
```json
{
  "success": true,
  "data": { /* actual data */ }
}
```

**List with Pagination:**
```json
{
  "success": true,
  "data": [ /* array of items */ ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

**Error:**
```json
{
  "success": false,
  "error": "error message"
}
```

## Testing Tools

### cURL
```bash
curl -X GET/POST/PUT/DELETE \
  -H "Content-Type: application/json" \
  -d '{"key": "value"}' \
  http://localhost:3000/api/...
```

### Postman
- Import endpoints from this document
- Set request method, URL, and body
- Send and view responses

### Insomnia
- Similar to Postman
- Good for team collaboration

### JavaScript (Fetch API)
```javascript
fetch('http://localhost:3000/api/posts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title, content, author })
})
.then(res => res.json())
.then(data => console.log(data));
```

### Python (requests)
```python
import requests

response = requests.post(
  'http://localhost:3000/api/posts',
  json={'title': title, 'content': content, 'author': author}
)
print(response.json())
```
