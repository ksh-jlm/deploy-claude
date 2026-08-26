# Prisma 마이그레이션 가이드

## 사전 준비 사항

1. **MySQL 데이터베이스 실행 확인**
   ```bash
   # MySQL 서버 실행 여부 확인
   mysql -u hr -p1234 -h localhost
   ```

2. **환경 변수 확인**
   - `.env` 파일의 `DATABASE_URL` 설정 확인
   - 현재 설정: `mysql://hr:1234@localhost:3306/claude`

## 마이그레이션 단계

### 1단계: 마이그레이션 생성 및 실행
```bash
# 마이그레이션 파일 생성 및 데이터베이스에 적용
npx prisma migrate dev --name init
```

**결과:**
- `prisma/migrations/` 디렉토리 생성
- `{타임스탐프}_init/migration.sql` 파일 생성
- 데이터베이스에 `tbl_post`와 `tbl_comment` 테이블 생성
- Prisma Client 코드 생성

### 2단계: Prisma Studio에서 데이터 확인
```bash
# Prisma Studio 실행 (브라우저에서 자동 열림)
npx prisma studio
```

**확인 사항:**
- `tbl_post` 테이블 구조
- `tbl_comment` 테이블 구조
- 관계 설정 확인

## 테스트 데이터 초기화 (선택사항)

### seed.js 파일 작성
```javascript
import prisma from "./client.js";

async function main() {
  // 기존 데이터 삭제 (Cascade 자동 적용)
  await prisma.post.deleteMany({});

  // 테스트 게시글 생성
  const post1 = await prisma.post.create({
    data: {
      title: "첫 번째 게시글",
      content: "이것은 테스트 게시글입니다.",
      author: "홍길동",
    },
  });

  const post2 = await prisma.post.create({
    data: {
      title: "두 번째 게시글",
      content: "두 번째 테스트 게시글입니다.",
      author: "김영희",
    },
  });

  // 테스트 댓글 생성
  await prisma.comment.create({
    data: {
      content: "좋은 글입니다!",
      author: "이순신",
      postId: post1.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: "감사합니다.",
      author: "세종대왕",
      postId: post1.id,
    },
  });

  console.log("✓ 테스트 데이터 생성 완료");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

### 테스트 데이터 실행
```bash
npx prisma db seed
```

**package.json 설정:**
```json
{
  "prisma": {
    "seed": "node prisma/seed.js"
  }
}
```

## 데이터베이스 리셋 (주의!)

```bash
# 모든 데이터를 삭제하고 마이그레이션 다시 실행
npx prisma migrate reset
```

## 마이그레이션 상태 확인

```bash
# 마이그레이션 상태 조회
npx prisma migrate status
```

## 자주 하는 질문 (FAQ)

### Q: 스키마를 변경했을 때는?
```bash
# 변경 사항을 스키마에 반영 후 실행
npx prisma migrate dev --name <변경_설명>
# 예: npx prisma migrate dev --name add_category_to_post
```

### Q: 프로덕션 환경 배포는?
```bash
# 마이그레이션만 실행 (자동으로 prisma generate 포함)
npx prisma migrate deploy
```

### Q: Prisma Client 코드를 다시 생성하려면?
```bash
npx prisma generate
```

### Q: 데이터베이스 연결 문제가 발생했을 때?
```bash
# 1. .env 파일의 DATABASE_URL 확인
# 2. MySQL 서버 실행 확인
# 3. 아래 명령어로 연결 테스트
npx prisma db execute --stdin
```

## 다음 단계

마이그레이션이 완료되면 다음을 진행하세요:

1. **Express.js 백엔드 구현** (3단계)
   - POST 라우터 (게시글 및 댓글 작성)
   - GET 라우터 (게시글 및 댓글 조회)
   - PUT/PATCH 라우터 (게시글 수정)
   - DELETE 라우터 (게시글 및 댓글 삭제)

2. **테스트**
   - Postman이나 curl로 API 테스트
   - Prisma Studio에서 데이터 검증

3. **프론트엔드 구현** (4단계)
   - HTML/CSS/JavaScript로 UI 제작
   - API 연동 테스트
