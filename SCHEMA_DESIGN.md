# Prisma DB 스키마 설계 (2단계)

## 개요
비회원 게시판을 위한 Prisma ORM 데이터베이스 스키마 설계가 완료되었습니다.

## 데이터 모델

### 1. Post (게시글) 모델
- **테이블명**: `tbl_post`
- **필드**:
  - `id` (Int, PK, Auto-increment)
  - `title` (VarChar(255)) - 게시글 제목
  - `content` (LongText) - 게시글 내용
  - `author` (VarChar(100)) - 작성자명
  - `createdAt` (DateTime) - 생성시간 (자동 설정)
  - `updatedAt` (DateTime) - 수정시간 (자동 업데이트)
  - `comments` (관계) - 댓글 목록 (1:N)

- **인덱싱**:
  - `author` - 작성자로 검색 성능 향상
  - `createdAt` - 시간순 정렬 성능 향상

### 2. Comment (댓글) 모델
- **테이블명**: `tbl_comment`
- **필드**:
  - `id` (Int, PK, Auto-increment)
  - `content` (LongText) - 댓글 내용
  - `author` (VarChar(100)) - 작성자명
  - `postId` (Int, FK) - 게시글 참조
  - `post` (관계) - 부모 게시글
  - `createdAt` (DateTime) - 생성시간 (자동 설정)
  - `updatedAt` (DateTime) - 수정시간 (자동 업데이트)

- **인덱싱**:
  - `postId` - 게시글별 댓글 조회 성능 향상
  - `author` - 작성자로 검색 성능 향상
  - `createdAt` - 시간순 정렬 성능 향상

- **관계 설정**:
  - Post와의 일대다(1:N) 관계
  - onDelete: Cascade - 게시글 삭제 시 해당 댓글 자동 삭제

## 관계도

```
Post (1) ─── (*) Comment
  ↓
  게시글 삭제 시 관련된 모든 댓글 자동 삭제
```

## 파일 위치

- **스키마 파일**: `/prisma/schema.prisma`
- **Prisma Client**: `/prisma/client.js`
- **환경 설정**: `/.env`
  ```
  DATABASE_URL="mysql://hr:1234@localhost:3306/claude"
  ```

## Prisma 의존성

- `prisma`: 6.4.1
- `@prisma/client`: 6.4.1

## 주요 특징

1. **타입 안정성**: Prisma Client는 자동으로 TypeScript/JavaScript 타입 생성
2. **자동 타임스탐프**: `createdAt`, `updatedAt` 자동 관리
3. **Cascade 삭제**: 게시글 삭제 시 관련 댓글 자동 삭제
4. **인덱싱**: 검색 및 정렬 성능 최적화
5. **다국어 지원**: VarChar와 LongText로 한글 지원

## 다음 단계

### 마이그레이션 초기화
```bash
# 마이그레이션 생성
npx prisma migrate dev --name init

# 또는 스키마 리셋 (테스트 환경)
npx prisma migrate reset
```

### 데이터베이스 확인
```bash
# Prisma Studio에서 데이터 조회 및 관리
npx prisma studio
```

### Express.js 백엔드 구현 (3단계)
- POST 라우터: `prisma.post.create()`
- GET 라우터: `prisma.post.findMany()`, `prisma.post.findUnique()`
- PUT/PATCH 라우터: `prisma.post.update()`
- DELETE 라우터: `prisma.post.delete()`
- 댓글 CRUD 라우터 동일 패턴 적용

## 스키마 검증

생성된 스키마는 다음을 만족합니다:
- ✓ 모든 필드의 데이터 타입 정의
- ✓ 기본 키(PK) 설정
- ✓ 외래 키(FK) 관계 정의
- ✓ Cascade 삭제 규칙
- ✓ 자동 타임스탐프
- ✓ 쿼리 성능을 위한 인덱싱
- ✓ MySQL 호환성 확인
