# Blog Backend API - Express.js REST API

완전한 게시글(Post)과 댓글(Comment) 기능을 제공하는 Express.js 기반의 RESTful API 서버입니다.

## 📋 프로젝트 개요

- **이름**: Blog Backend API
- **프레임워크**: Express.js 5.2.1
- **데이터베이스**: MySQL (Prisma ORM)
- **포트**: 3000 (환경변수로 변경 가능)
- **상태**: 완전히 구현됨, 테스트 가능

## 🚀 빠른 시작

### 1. 의존성 설치
```bash
npm install
```

### 2. 데이터베이스 마이그레이션
```bash
npx prisma migrate deploy
```

### 3. 서버 실행
```bash
node backend.js
```

### 4. API 테스트
```bash
curl http://localhost:3000/health
```

## 📚 주요 기능

### POST (게시글) 관리
- ✅ 게시글 작성 (CREATE)
- ✅ 게시글 목록 조회 (READ) - 페이징 지원
- ✅ 게시글 상세 조회 (READ with Comments)
- ✅ 게시글 수정 (UPDATE)
- ✅ 게시글 삭제 (DELETE) - Cascade 삭제

### Comment (댓글) 관리
- ✅ 댓글 작성 (CREATE)
- ✅ 댓글 목록 조회 (READ)
- ✅ 댓글 삭제 (DELETE)

### 추가 기능
- ✅ 페이징 지원 (page, limit)
- ✅ 자동 타임스탬프 (createdAt, updatedAt)
- ✅ 데이터 검증
- ✅ 에러 처리
- ✅ CORS 설정
- ✅ 요청 로깅

## 🔌 API 엔드포인트

### 게시글 API
| Method | Endpoint | 설명 | 상태 |
|--------|----------|------|------|
| GET | `/api/posts` | 게시글 목록 (페이징) | 200 |
| POST | `/api/posts` | 게시글 작성 | 201 |
| GET | `/api/posts/:id` | 게시글 상세 (댓글 포함) | 200 |
| PUT | `/api/posts/:id` | 게시글 수정 | 200 |
| DELETE | `/api/posts/:id` | 게시글 삭제 | 200 |

### 댓글 API
| Method | Endpoint | 설명 | 상태 |
|--------|----------|------|------|
| GET | `/api/posts/:id/comments` | 댓글 목록 | 200 |
| POST | `/api/posts/:id/comments` | 댓글 작성 | 201 |
| DELETE | `/api/comments/:id` | 댓글 삭제 | 200 |

### 유틸리티
| Method | Endpoint | 설명 | 상태 |
|--------|----------|------|------|
| GET | `/health` | 서버 상태 확인 | 200 |

## 📝 사용 예제

### 게시글 작성
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Post",
    "content": "This is my first blog post",
    "author": "John Doe"
  }'
```

### 게시글 목록 조회
```bash
curl "http://localhost:3000/api/posts?page=1&limit=10"
```

### 댓글 작성
```bash
curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Great post!",
    "author": "Jane Smith"
  }'
```

## 📖 상세 문서

- **[QUICKSTART.md](./QUICKSTART.md)** - 5분 내 시작하기
- **[API_GUIDE.md](./API_GUIDE.md)** - API 상세 설명서
- **[ENDPOINT_REFERENCE.md](./ENDPOINT_REFERENCE.md)** - 엔드포인트 레퍼런스
- **[TESTING_CHECKLIST.md](./TESTING_CHECKLIST.md)** - 테스트 체크리스트
- **[BACKEND_IMPLEMENTATION_SUMMARY.md](./BACKEND_IMPLEMENTATION_SUMMARY.md)** - 구현 상세

## 📊 데이터 모델

### Post (게시글)
```javascript
{
  id: Int (PK, Auto-increment),
  title: String (1-255 characters),
  content: String (Long text),
  author: String (1-100 characters),
  createdAt: DateTime (자동),
  updatedAt: DateTime (자동),
  comments: Comment[]
}
```

### Comment (댓글)
```javascript
{
  id: Int (PK, Auto-increment),
  content: String (Long text),
  author: String (1-100 characters),
  postId: Int (FK → Post.id),
  createdAt: DateTime (자동),
  updatedAt: DateTime (자동)
}
```

## 🔍 검증 규칙

### 게시글 작성/수정
- `title`: 필수, 1~255자
- `content`: 필수, 최소 1자
- `author`: 필수 (작성만), 1~100자

### 댓글 작성
- `content`: 필수, 최소 1자
- `author`: 필수, 1~100자

## 🛡️ 에러 처리

모든 API는 다음과 같은 형식의 응답을 반환합니다:

### 성공 응답
```json
{
  "success": true,
  "data": { /* 실제 데이터 */ }
}
```

### 실패 응답
```json
{
  "success": false,
  "error": "에러 메시지"
}
```

### HTTP 상태 코드
- **200 OK** - 성공 (GET, PUT, DELETE)
- **201 Created** - 리소스 생성 (POST)
- **400 Bad Request** - 잘못된 입력
- **404 Not Found** - 리소스 없음
- **500 Server Error** - 서버 에러

## 🧪 테스트

### cURL을 사용한 테스트
```bash
# 게시글 생성
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"test","content":"content","author":"author"}'

# 게시글 목록
curl http://localhost:3000/api/posts

# 상세 조회
curl http://localhost:3000/api/posts/1

# 수정
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"updated","content":"updated"}'

# 삭제
curl -X DELETE http://localhost:3000/api/posts/1
```

### Postman/Insomnia
- ENDPOINT_REFERENCE.md의 예제 참고
- 각 엔드포인트의 Request/Response 템플릿 제공

### 자동화 테스트 스크립트
```bash
chmod +x TEST_EXAMPLES.sh
./TEST_EXAMPLES.sh
```

## 🏗️ 구조

```
F:\claude_1900\workspace\cluade2\day02\
├── backend.js                          # Express 서버 메인 파일
├── package.json                        # 의존성 정의
├── .env                               # 환경 변수
├── prisma/
│   ├── schema.prisma                  # 데이터베이스 스키마
│   ├── migrations/                    # DB 마이그레이션
│   └── client.js                      # Prisma Client 싱글톤
├── README.md                          # 이 파일
├── QUICKSTART.md                      # 빠른 시작 가이드
├── API_GUIDE.md                       # API 상세 설명서
├── ENDPOINT_REFERENCE.md              # 엔드포인트 레퍼런스
├── TESTING_CHECKLIST.md               # 테스트 체크리스트
├── BACKEND_IMPLEMENTATION_SUMMARY.md  # 구현 상세
└── TEST_EXAMPLES.sh                   # 테스트 스크립트
```

## 🔧 기술 스택

- **Runtime**: Node.js
- **프레임워크**: Express.js 5.2.1
- **ORM**: Prisma 6.4.1
- **데이터베이스**: MySQL
- **CORS**: cors 2.8.6
- **환경 설정**: dotenv

## ⚙️ 환경 변수

```bash
# .env
DATABASE_URL="mysql://username:password@localhost:3306/database"
PORT=3000  # 선택사항, 기본값 3000
```

## 🚦 실행 모드

### 개발 환경
```bash
node backend.js
```

### 배포 환경
```bash
PORT=8000 node backend.js
```

## 📈 성능 특징

- ✅ 페이징으로 효율적인 메모리 사용
- ✅ 데이터베이스 인덱싱 (author, createdAt, postId)
- ✅ Cascade 삭제로 데이터 무결성 유지
- ✅ 자동 타임스탬프 관리

## 🔐 보안 고려사항

- ✅ SQL Injection 방지 (Prisma 파라미터화 쿼리)
- ✅ 입력 검증 (길이, 필수 필드)
- ✅ CORS 설정 (localhost 허용)
- ✅ HTTP 상태 코드 사용

**주의**: 프로덕션 환경에서는 다음을 추가로 고려하세요:
- 인증/인가 (JWT, OAuth)
- HTTPS 설정
- CORS 도메인 제한
- Rate limiting
- 로그 관리

## 🐛 문제 해결

### 포트 이미 사용 중
```bash
PORT=3001 node backend.js
```

### 데이터베이스 연결 실패
1. MySQL 서버 실행 확인
2. .env 파일의 DATABASE_URL 확인
3. 데이터베이스 및 사용자 존재 확인

### Prisma 에러
```bash
npx prisma generate
npx prisma migrate deploy
```

## 🚀 다음 단계

이 백엔드 API는 프론트엔드 개발을 위해 완전히 준비되었습니다:

1. **프론트엔드 개발**
   - React, Vue, Vanilla JS 등 사용 가능
   - fetch() 또는 axios로 API 호출
   - 게시글과 댓글 UI 구현

2. **추가 기능** (선택사항)
   - 사용자 인증 시스템
   - 검색 기능
   - 카테고리 분류
   - 좋아요/추천 기능
   - 권한 관리

3. **배포**
   - Heroku, AWS, Azure 등으로 배포
   - 환경 변수 설정
   - 성능 모니터링

## 📝 주요 특징 정리

| 기능 | 상태 | 설명 |
|------|------|------|
| CRUD 게시글 | ✅ | 완전히 구현됨 |
| CRUD 댓글 | ✅ | 완전히 구현됨 |
| 페이징 | ✅ | 게시글 목록 지원 |
| 타임스탬프 | ✅ | createdAt, updatedAt 자동 관리 |
| 검증 | ✅ | 입력 데이터 검증 |
| 에러 처리 | ✅ | 일관된 에러 응답 |
| 로깅 | ✅ | 모든 요청 로깅 |
| CORS | ✅ | localhost 허용 |
| Cascade 삭제 | ✅ | 게시글 삭제 시 댓글 자동 삭제 |

## 👨‍💻 개발자 정보

- **구현**: Claude (Anthropic)
- **이메일**: lycos0816@gmail.com
- **날짜**: 2026-08-19
- **상태**: 완전히 테스트 가능

## 📄 라이센스

MIT License - 자유롭게 사용, 수정, 배포 가능

## 🤝 기여

이 프로젝트는 학습 목적으로 제작되었습니다. 개선 사항이나 버그 리포트는 언제든 환영합니다.

---

**준비 완료!** 🎉

이 백엔드 API는 다음 단계인 프론트엔드 개발을 위해 완전히 준비되었습니다.
[QUICKSTART.md](./QUICKSTART.md)에서 시작하세요!
