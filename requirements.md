# 비회원 게시판 기능명세서

## 1. 주요 기능 목록

### 핵심 기능
- 게시글 목록 조회 (페이지 분할 포함)
- 게시글 상세 조회
- 게시글 작성
- 게시글 수정
- 게시글 삭제
- 댓글 작성
- 댓글 조회
- 댓글 삭제

### 지원하지 않는 기능
- 회원 인증/로그인
- 이미지/영상 첨부

---

## 2. 필요한 엔티티(테이블)와 관계

### 엔티티 구조

#### Post (게시글)
```
id              Int         @id @default(autoincrement())
title           String      @db.VarChar(255)
content         String      @db.Text
author          String      @db.VarChar(100)  // 비회원이므로 이름만 저장
createdAt       DateTime    @default(now())
updatedAt       DateTime    @updatedAt
comments        Comment[]   @relation("PostComments")
```

#### Comment (댓글)
```
id              Int         @id @default(autoincrement())
content         String      @db.Text
author          String      @db.VarChar(100)  // 비회원이므로 이름만 저장
postId          Int
post            Post        @relation("PostComments", fields: [postId], references: [id], onDelete: Cascade)
createdAt       DateTime    @default(now())
updatedAt       DateTime    @updatedAt
```

### 관계도
```
Post (1) -----> (*) Comment
- 한 개의 게시글에 여러 개의 댓글
- 게시글 삭제 시 관련 댓글도 자동 삭제
```

---

## 3. API 엔드포인트 목록

### POST 관련
| 메서드 | 경로 | 설명 | 요청 본문 |
|--------|------|------|----------|
| GET | `/api/posts` | 게시글 목록 조회 (페이징) | query: page, limit |
| GET | `/api/posts/:id` | 게시글 상세 조회 | - |
| POST | `/api/posts` | 게시글 작성 | { title, content, author } |
| PUT | `/api/posts/:id` | 게시글 수정 | { title, content } |
| DELETE | `/api/posts/:id` | 게시글 삭제 | - |

### Comment 관련
| 메서드 | 경로 | 설명 | 요청 본문 |
|--------|------|------|----------|
| GET | `/api/posts/:id/comments` | 게시글의 댓글 조회 | - |
| POST | `/api/posts/:id/comments` | 댓글 작성 | { content, author } |
| DELETE | `/api/comments/:id` | 댓글 삭제 | - |

---

## 4. 프론트엔드 페이지 구조

### 페이지 계층도

```
App
├── PostList (게시글 목록 페이지)
│   ├── PostCard 컴포넌트 (각 게시글 미리보기)
│   ├── Pagination 컴포넌트 (페이지 넘김)
│   └── WriteButton (게시글 작성 버튼)
│
├── PostWrite (게시글 작성 페이지)
│   ├── form fields: 제목, 내용, 작성자
│   └── submit/cancel buttons
│
├── PostDetail (게시글 상세 페이지)
│   ├── PostContent (제목, 내용, 작성자, 날짜)
│   ├── PostActions (수정, 삭제 버튼)
│   ├── EditModal (게시글 수정 모달)
│   ├── CommentList (댓글 목록)
│   │   └── CommentItem 컴포넌트 (각 댓글 + 삭제 버튼)
│   └── CommentForm (댓글 작성 폼)
│       ├── textarea: 댓글 내용
│       ├── input: 작성자 이름
│       └── submit button
│
└── NotFound (존재하지 않는 페이지)
```

### 주요 페이지 상세

#### PostList Page
- 게시글을 카드 형식으로 표시
- 제목, 작성자, 작성 날짜 표시
- 페이징 처리 (기본 10개 per page)
- 새 게시글 작성 버튼
- 클릭 시 PostDetail로 이동

#### PostWrite Page
- 게시글 작성 폼
- 필드: 제목(required), 내용(required), 작성자(required)
- 작성 완료 후 PostDetail로 이동

#### PostDetail Page
- 게시글 전체 내용 표시
- 작성자, 작성 일시, 수정 일시 표시
- 게시글 수정 버튼 (인라인 또는 모달)
- 게시글 삭제 버튼 (확인 후 목록으로 이동)
- 댓글 목록 표시 (최신순, 무한 스크롤 또는 페이징)
- 댓글 각각에 삭제 버튼 표시
- 댓글 작성 폼 (작성자, 내용)

---

## 5. 비즈니스 규칙

1. **비회원 방식**
   - 회원 인증 불필요
   - 각 게시글/댓글마다 작성자 이름 입력

2. **게시글 관리**
   - 제목, 내용은 필수 입력
   - 수정/삭제는 게시글 상세 페이지에서만 가능
   - 삭제 시 관련 댓글도 함께 삭제

3. **댓글 관리**
   - 댓글 내용, 작성자 이름은 필수 입력
   - 게시글당 댓글 무제한 등록 가능
   - 각 댓글에 개별 삭제 기능 제공
   - 삭제 시 해당 댓글만 제거

4. **데이터 표시**
   - 게시글: 작성일, 수정일 표시
   - 댓글: 작성일 표시
   - 목록: 최신순 정렬 (최신 게시글이 위에)

---

## 6. 기술 스택

- **백엔드**: Express.js + Prisma ORM + MySQL
- **프론트엔드**: React (또는 Vanilla JS)
- **데이터베이스**: MySQL

---

## 다음 단계

1. ✅ 요구사항 분석 (현재)
2. DB 스키마 설계 (Prisma schema.prisma)
3. 백엔드 API 구현 (Express 라우터)
4. 프론트엔드 구현 (UI 페이지)
5. 테스트 및 통합
