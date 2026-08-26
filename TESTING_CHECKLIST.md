# Backend Testing Checklist

## Pre-Testing Setup

- [ ] Node.js 설치 확인 (`node --version`)
- [ ] npm 설치 확인 (`npm --version`)
- [ ] 의존성 설치 완료 (`npm install`)
- [ ] MySQL 서버 실행 확인
- [ ] 데이터베이스 마이그레이션 완료 (`npx prisma migrate deploy`)
- [ ] `.env` 파일 설정 확인

## Server Startup Tests

### Test 1: 서버 실행
```bash
node backend.js
```
- [ ] 에러 없이 시작 확인
- [ ] "Server running on port 3000" 메시지 출력 확인
- [ ] 서버가 포트 3000에서 대기 중인지 확인

### Test 2: Health Check
```bash
curl http://localhost:3000/health
```
**Expected Response:**
```json
{"status": "ok"}
```
- [ ] 200 상태 코드
- [ ] 올바른 JSON 응답

---

## POST API Tests

### Test 3: 게시글 작성 (성공)
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Post 1",
    "content": "This is a test post",
    "author": "TestUser"
  }'
```
- [ ] 201 Created 상태 코드
- [ ] success: true
- [ ] 응답에 id 포함
- [ ] 응답에 createdAt, updatedAt 포함
- [ ] author 필드 확인

### Test 4: 게시글 작성 - 필수 필드 누락
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Missing content"
  }'
```
- [ ] 400 Bad Request 상태 코드
- [ ] success: false
- [ ] error 메시지 포함
- [ ] "필수입니다" 메시지 확인

### Test 5: 게시글 작성 - 제목 길이 초과
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "'$(printf 'a%.0s' {1..300})'",
    "content": "Test",
    "author": "User"
  }'
```
- [ ] 400 Bad Request 상태 코드
- [ ] "255자" 관련 에러 메시지

### Test 6: 게시글 작성 - 빈 제목
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "   ",
    "content": "Test",
    "author": "User"
  }'
```
- [ ] 400 Bad Request 상태 코드
- [ ] 유효성 검사 에러 메시지

### Test 7: 게시글 목록 조회 (기본)
```bash
curl http://localhost:3000/api/posts
```
- [ ] 200 OK 상태 코드
- [ ] success: true
- [ ] data는 배열
- [ ] pagination 객체 포함
- [ ] page: 1, limit: 10 확인

### Test 8: 게시글 목록 조회 (페이징)
```bash
curl "http://localhost:3000/api/posts?page=2&limit=5"
```
- [ ] page: 2, limit: 5 반영됨
- [ ] totalPages 계산 올바름

### Test 9: 게시글 상세 조회 (ID 1)
```bash
curl http://localhost:3000/api/posts/1
```
- [ ] 200 OK 상태 코드
- [ ] success: true
- [ ] data는 객체
- [ ] comments 배열 포함
- [ ] id, title, content, author 모두 포함

### Test 10: 게시글 상세 조회 - 없는 ID
```bash
curl http://localhost:3000/api/posts/99999
```
- [ ] 404 Not Found 상태 코드
- [ ] success: false
- [ ] "찾을 수 없습니다" 에러 메시지

### Test 11: 게시글 수정 (성공)
```bash
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated Content"
  }'
```
- [ ] 200 OK 상태 코드
- [ ] success: true
- [ ] title이 수정됨
- [ ] content가 수정됨
- [ ] updatedAt이 변경됨
- [ ] author는 변경되지 않음

### Test 12: 게시글 수정 - 없는 ID
```bash
curl -X PUT http://localhost:3000/api/posts/99999 \
  -H "Content-Type: application/json" \
  -d '{"title": "Test", "content": "Test"}'
```
- [ ] 404 Not Found 상태 코드
- [ ] "찾을 수 없습니다" 에러 메시지

### Test 13: 게시글 수정 - 필수 필드 누락
```bash
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Only title"}'
```
- [ ] 400 Bad Request 상태 코드
- [ ] "필수입니다" 에러 메시지

### Test 14: 게시글 삭제 (성공)
```bash
# 먼저 새로운 게시글 생성
NEW_ID=$(curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Delete Test","content":"Test","author":"User"}' \
  | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)

# 삭제
curl -X DELETE http://localhost:3000/api/posts/$NEW_ID
```
- [ ] 200 OK 상태 코드
- [ ] success: true
- [ ] "삭제되었습니다" 메시지
- [ ] 삭제된 ID 포함

### Test 15: 게시글 삭제 - 없는 ID
```bash
curl -X DELETE http://localhost:3000/api/posts/99999
```
- [ ] 404 Not Found 상태 코드
- [ ] "찾을 수 없습니다" 에러 메시지

### Test 16: 게시글 삭제 - Cascade 확인
```bash
# 게시글 생성
curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Post","content":"Content","author":"User"}'

# 댓글 작성 (위에서 받은 post ID 사용)
curl -s -X POST http://localhost:3000/api/posts/[ID]/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"Comment","author":"User"}'

# 게시글 삭제
curl -X DELETE http://localhost:3000/api/posts/[ID]

# 삭제된 게시글의 댓글 확인
curl http://localhost:3000/api/posts/[ID]/comments
```
- [ ] 게시글 삭제됨
- [ ] 댓글도 자동 삭제됨

---

## Comment API Tests

### Test 17: 댓글 작성 (성공)
```bash
curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Great post!",
    "author": "Commenter"
  }'
```
- [ ] 201 Created 상태 코드
- [ ] success: true
- [ ] id 포함
- [ ] postId 확인
- [ ] createdAt, updatedAt 포함

### Test 18: 댓글 작성 - 필수 필드 누락
```bash
curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{"content": "Test"}'
```
- [ ] 400 Bad Request 상태 코드
- [ ] "필수입니다" 에러 메시지

### Test 19: 댓글 작성 - 없는 게시글
```bash
curl -X POST http://localhost:3000/api/posts/99999/comments \
  -H "Content-Type: application/json" \
  -d '{"content": "Test", "author": "User"}'
```
- [ ] 404 Not Found 상태 코드
- [ ] "게시글을 찾을 수 없습니다" 메시지

### Test 20: 댓글 목록 조회 (게시글 1)
```bash
curl http://localhost:3000/api/posts/1/comments
```
- [ ] 200 OK 상태 코드
- [ ] success: true
- [ ] data는 배열
- [ ] createdAt 기준 최신순 정렬 확인

### Test 21: 댓글 목록 조회 - 없는 게시글
```bash
curl http://localhost:3000/api/posts/99999/comments
```
- [ ] 404 Not Found 상태 코드
- [ ] "게시글을 찾을 수 없습니다" 메시지

### Test 22: 댓글 삭제 (성공)
```bash
# 댓글 ID를 위 테스트에서 얻음
curl -X DELETE http://localhost:3000/api/comments/1
```
- [ ] 200 OK 상태 코드
- [ ] success: true
- [ ] "삭제되었습니다" 메시지
- [ ] 삭제된 댓글 ID 포함

### Test 23: 댓글 삭제 - 없는 댓글
```bash
curl -X DELETE http://localhost:3000/api/comments/99999
```
- [ ] 404 Not Found 상태 코드
- [ ] "댓글을 찾을 수 없습니다" 메시지

---

## Integration Tests

### Test 24: 게시글과 댓글 통합 테스트
```bash
# 1. 게시글 생성
POST /api/posts

# 2. 댓글 작성
POST /api/posts/[id]/comments

# 3. 게시글 상세 조회 (댓글 포함 확인)
GET /api/posts/[id]

# 4. 댓글만 조회
GET /api/posts/[id]/comments

# 5. 댓글 삭제
DELETE /api/comments/[comment_id]

# 6. 게시글 삭제 (댓글 Cascade 삭제 확인)
DELETE /api/posts/[id]
```
- [ ] 모든 단계 성공

### Test 25: 다중 게시글 페이징 테스트
```bash
# 15개 게시글 생성
for i in {1..15}; do
  curl -X POST http://localhost:3000/api/posts \
    -H "Content-Type: application/json" \
    -d "{\"title\":\"Post $i\",\"content\":\"Content\",\"author\":\"User\"}"
done

# 페이지 1 조회 (기본 10개)
curl http://localhost:3000/api/posts?page=1

# 페이지 2 조회 (5개)
curl http://localhost:3000/api/posts?page=2

# 페이지 3 조회 (빈 페이지)
curl http://localhost:3000/api/posts?page=3
```
- [ ] page=1: 10개 항목, totalPages=2
- [ ] page=2: 5개 항목, totalPages=2
- [ ] page=3: 0개 항목, totalPages=2

---

## Data Validation Tests

### Test 26: 문자열 공백 처리
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "  Trimmed Title  ",
    "content": "  Content  ",
    "author": "  User  "
  }'
```
- [ ] 공백이 제거됨
- [ ] 정상 저장

### Test 27: 긴 작성자명 (100자)
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test",
    "content": "Test",
    "author": "'$(printf 'a%.0s' {1..100})'"
  }'
```
- [ ] 정상 저장

### Test 28: 긴 작성자명 (101자)
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test",
    "content": "Test",
    "author": "'$(printf 'a%.0s' {1..101})'"
  }'
```
- [ ] 400 Bad Request
- [ ] "100자" 관련 에러 메시지

---

## Performance Tests

### Test 29: 대량 데이터 조회
```bash
# 100개 게시글 생성
for i in {1..100}; do
  curl -X POST http://localhost:3000/api/posts \
    -H "Content-Type: application/json" \
    -d "{\"title\":\"Post $i\",\"content\":\"Content\",\"author\":\"User\"}"
done

# 페이지 1 조회 성능 측정
time curl http://localhost:3000/api/posts?page=1&limit=10
```
- [ ] 응답 시간 < 1초
- [ ] 모든 데이터 정상 조회

---

## Error Handling Tests

### Test 30: 유효하지 않은 페이지 번호
```bash
curl http://localhost:3000/api/posts?page=abc
```
- [ ] page=1로 기본값 사용
- [ ] 200 OK 반환

### Test 31: 잘못된 JSON
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{invalid json}'
```
- [ ] 400 Bad Request 또는 500 Server Error
- [ ] 에러 처리 확인

### Test 32: 없는 엔드포인트
```bash
curl http://localhost:3000/api/nonexistent
```
- [ ] 404 Not Found
- [ ] "요청한 엔드포인트를 찾을 수 없습니다" 메시지

---

## Database Tests

### Test 33: 데이터 지속성 확인
```bash
# 게시글 생성
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Persistent","content":"Test","author":"User"}'

# 서버 재시작
# (Ctrl+C로 서버 중지, 다시 시작)

# 게시글 여전히 존재 확인
curl http://localhost:3000/api/posts
```
- [ ] 게시글이 여전히 존재

### Test 34: Timestamp 검증
```bash
# 게시글 생성
RESPONSE=$(curl -s -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Timestamp","content":"Test","author":"User"}')

# createdAt, updatedAt 확인
echo $RESPONSE | grep -E '"createdAt"|"updatedAt"'
```
- [ ] createdAt 포함
- [ ] updatedAt 포함
- [ ] ISO 8601 형식

---

## Logging Tests

### Test 35: 요청 로깅 확인
```bash
# 서버 실행 중 요청 수행
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Log Test","content":"Test","author":"User"}'

# 콘솔 확인
```
- [ ] POST /api/posts 로그 출력
- [ ] 타임스탬프 포함
- [ ] 요청 바디 출력

---

## Final Checklist

- [ ] 모든 30+ 테스트 완료
- [ ] 에러 처리 정상 작동
- [ ] 데이터 검증 정상 작동
- [ ] 페이징 정상 작동
- [ ] 관계 데이터 정상 작동
- [ ] Cascade 삭제 정상 작동
- [ ] 로깅 정상 작동
- [ ] 성능 만족스러움
- [ ] 데이터 지속성 확인

## 테스트 완료!

모든 테스트가 완료되면 백엔드 구현이 완료된 것입니다.
프론트엔드 개발을 위해 다음 단계로 진행하세요.
