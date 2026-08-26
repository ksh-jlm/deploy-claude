# 2단계: Prisma DB 스키마 설계 - 완료 보고서

## 작업 개요

비회원 게시판의 데이터베이스 스키마를 Prisma ORM으로 설계하고 구현했습니다.

## 완료된 작업

### 1. Prisma 스키마 파일 생성
**파일**: `F:\claude_1900\workspace\cluade2\day02\prisma\schema.prisma`

**주요 내용:**
- MySQL 데이터소스 설정
- Prisma Client 제너레이터 설정
- Post 모델 정의 (게시글)
- Comment 모델 정의 (댓글)

### 2. 데이터 모델 설계

#### Post (게시글) 모델
```prisma
model Post {
  @@map("tbl_post")
  
  id        Int       @id @default(autoincrement())
  title     String    @db.VarChar(255)
  content   String    @db.LongText
  author    String    @db.VarChar(100)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  comments  Comment[]
  
  @@index([author])
  @@index([createdAt])
}
```

**특징:**
- 자동 증가하는 기본 키
- 255자 제한의 제목
- 무제한 텍스트 내용
- 자동 생성/수정 시간
- 댓글과의 일대다 관계
- 작성자와 생성시간 인덱싱

#### Comment (댓글) 모델
```prisma
model Comment {
  @@map("tbl_comment")
  
  id        Int       @id @default(autoincrement())
  content   String    @db.LongText
  author    String    @db.VarChar(100)
  postId    Int
  post      Post      @relation(fields: [postId], references: [id], onDelete: Cascade)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  
  @@index([postId])
  @@index([author])
  @@index([createdAt])
}
```

**특징:**
- 게시글에 대한 외래 키
- Cascade 삭제 (게시글 삭제 시 댓글 자동 삭제)
- 자동 생성/수정 시간
- 다중 인덱싱 (조회 성능 최적화)

### 3. Prisma Client 초기화 파일
**파일**: `F:\claude_1900\workspace\cluade2\day02\prisma\client.js`

```javascript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default prisma;
```

**용도:**
- Express.js 라우터에서 데이터베이스 접근
- 싱글톤 패턴으로 연결 재사용

### 4. 문서화

#### SCHEMA_DESIGN.md
- 데이터 모델 상세 설명
- 필드 및 관계 정의
- 인덱싱 전략
- 다음 단계 안내

#### MIGRATION_GUIDE.md
- 마이그레이션 초기화 방법
- Prisma Studio 사용법
- 테스트 데이터 시딩
- FAQ 및 문제 해결

#### PRISMA_USAGE_EXAMPLE.md
- Post CRUD 작업 예제
- Comment CRUD 작업 예제
- 트랜잭션 처리
- Express.js 통합 예시

## 스키마 설계 원칙

### 1. 타입 안정성
- 정확한 필드 타입 정의
- Prisma Client 자동 타입 생성
- TypeScript 지원

### 2. 성능 최적화
- 전략적 인덱싱
  - Post: author, createdAt
  - Comment: postId, author, createdAt
- 외래 키 인덱싱 자동 포함

### 3. 데이터 무결성
- 기본 키 설정
- 외래 키 제약 (Cascade 삭제)
- 자동 타임스탐프 관리

### 4. 확장성
- 한글 지원 (VarChar, LongText)
- 충분한 필드 크기
- 명확한 테이블명 (tbl_ 프리픽스)

## 환경 설정 확인

### package.json
```json
{
  "devDependencies": {
    "@prisma/client": "6.4.1",
    "prisma": "6.4.1"
  },
  "dependencies": {
    "cors": "^2.8.6",
    "express": "^5.2.1"
  }
}
```

### .env
```
DATABASE_URL="mysql://hr:1234@localhost:3306/claude"
```

## 마이그레이션 준비

### 실행 명령어
```bash
# 1. 마이그레이션 생성 및 실행
npx prisma migrate dev --name init

# 2. Prisma Studio에서 확인
npx prisma studio

# 3. 테스트 데이터 시딩 (선택사항)
npx prisma db seed
```

### 생성되는 파일
- `prisma/migrations/` 디렉토리
- `{타임스탐프}_init/migration.sql`
- `.prisma/client/` (생성된 타입)

## 데이터베이스 구조

### MySQL 테이블

#### tbl_post
| 컬럼명 | 타입 | 설명 |
|-------|------|------|
| id | INT | 기본 키 (자동 증가) |
| title | VARCHAR(255) | 게시글 제목 |
| content | LONGTEXT | 게시글 내용 |
| author | VARCHAR(100) | 작성자 |
| createdAt | DATETIME | 생성 시간 |
| updatedAt | DATETIME | 수정 시간 |

**인덱스:**
- PRIMARY KEY (id)
- INDEX (author)
- INDEX (createdAt)

#### tbl_comment
| 컬럼명 | 타입 | 설명 |
|-------|------|------|
| id | INT | 기본 키 (자동 증가) |
| content | LONGTEXT | 댓글 내용 |
| author | VARCHAR(100) | 작성자 |
| postId | INT | 게시글 FK |
| createdAt | DATETIME | 생성 시간 |
| updatedAt | DATETIME | 수정 시간 |

**인덱스:**
- PRIMARY KEY (id)
- FOREIGN KEY (postId) ON DELETE CASCADE
- INDEX (postId)
- INDEX (author)
- INDEX (createdAt)

## 3단계 준비

다음 단계에서는 이 스키마를 기반으로 Express.js 백엔드 CRUD 로직을 구현합니다:

### POST 엔드포인트
- `POST /api/posts` - 게시글 작성
- `POST /api/posts/:id/comments` - 댓글 작성

### GET 엔드포인트
- `GET /api/posts` - 게시글 목록 (페이징)
- `GET /api/posts/:id` - 게시글 상세 (댓글 포함)
- `GET /api/posts/:id/comments` - 댓글 목록

### PUT/PATCH 엔드포인트
- `PUT /api/posts/:id` - 게시글 수정
- `PATCH /api/posts/:id` - 게시글 부분 수정
- `PATCH /api/comments/:id` - 댓글 수정

### DELETE 엔드포인트
- `DELETE /api/posts/:id` - 게시글 삭제 (댓글 자동 삭제)
- `DELETE /api/comments/:id` - 댓글 삭제

## 체크리스트

- ✅ Prisma 스키마 파일 생성
- ✅ Post 모델 정의
- ✅ Comment 모델 정의
- ✅ 관계 설정 (1:N, Cascade)
- ✅ 인덱싱 설정
- ✅ Prisma Client 초기화
- ✅ 마이그레이션 가이드 작성
- ✅ 사용 예제 문서화
- ✅ 환경 설정 확인
- ✅ 다음 단계 준비

## 파일 목록

생성된 파일:
1. `/prisma/schema.prisma` - 데이터베이스 스키마
2. `/prisma/client.js` - Prisma Client 초기화
3. `/SCHEMA_DESIGN.md` - 스키마 설계 문서
4. `/MIGRATION_GUIDE.md` - 마이그레이션 가이드
5. `/PRISMA_USAGE_EXAMPLE.md` - 사용 예제
6. `/STEP2_SUMMARY.md` - 이 파일 (완료 보고서)

## 결론

Prisma ORM을 이용한 데이터베이스 스키마 설계가 완료되었습니다. 
MySQL과의 연동, 관계 설정, 인덱싱 등 모든 요소가 최적화되어 있으며,
다음 단계인 Express.js 백엔드 구현을 위한 기초가 마련되었습니다.

---
**작성 일시**: 2026-08-19
**프로젝트**: 비회원 게시판
**단계**: 2단계 - Prisma DB 스키마 설계
**상태**: ✅ 완료
