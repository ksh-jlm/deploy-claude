# Prisma Client 사용 예제

## Prisma Client 임포트

```javascript
import prisma from "./prisma/client.js";
```

## Post (게시글) CRUD 작업

### CREATE - 게시글 작성
```javascript
// 단일 게시글 생성
const newPost = await prisma.post.create({
  data: {
    title: "새로운 게시글",
    content: "게시글 내용입니다.",
    author: "홍길동",
  },
});
console.log(newPost);
// 출력: { id: 1, title: "...", content: "...", author: "...", createdAt: ..., updatedAt: ... }

// 여러 게시글 생성
const posts = await prisma.post.createMany({
  data: [
    { title: "제목1", content: "내용1", author: "작성자1" },
    { title: "제목2", content: "내용2", author: "작성자2" },
  ],
});
console.log(posts.count); // 2
```

### READ - 게시글 조회

#### 모든 게시글 조회
```javascript
const allPosts = await prisma.post.findMany({
  include: {
    comments: true, // 댓글도 함께 조회
  },
});
```

#### 특정 ID의 게시글 조회
```javascript
const post = await prisma.post.findUnique({
  where: { id: 1 },
  include: {
    comments: {
      orderBy: { createdAt: "desc" },
    },
  },
});
```

#### 페이징 처리
```javascript
const page = 1;
const pageSize = 10;

const posts = await prisma.post.findMany({
  skip: (page - 1) * pageSize,
  take: pageSize,
  orderBy: { createdAt: "desc" },
});
```

#### 조건 검색
```javascript
// 작성자로 검색
const authorPosts = await prisma.post.findMany({
  where: {
    author: "홍길동",
  },
});

// 제목에 키워드 포함
const searchPosts = await prisma.post.findMany({
  where: {
    title: {
      contains: "검색어",
    },
  },
});

// 날짜 범위 검색
const datePosts = await prisma.post.findMany({
  where: {
    createdAt: {
      gte: new Date("2024-01-01"),
      lt: new Date("2024-12-31"),
    },
  },
});

// 복합 조건
const complexSearch = await prisma.post.findMany({
  where: {
    AND: [
      { author: "홍길동" },
      { title: { contains: "공지" } },
      { createdAt: { gte: new Date("2024-01-01") } },
    ],
  },
});
```

#### 정렬 및 개수 제한
```javascript
const topPosts = await prisma.post.findMany({
  take: 5, // 상위 5개
  orderBy: { createdAt: "desc" }, // 최신순
});
```

### UPDATE - 게시글 수정
```javascript
// 특정 게시글 수정
const updatedPost = await prisma.post.update({
  where: { id: 1 },
  data: {
    title: "수정된 제목",
    content: "수정된 내용",
  },
});

// 여러 게시글 수정
const updateMany = await prisma.post.updateMany({
  where: { author: "홍길동" },
  data: { author: "김영희" }, // 홍길동의 모든 게시글을 김영희로 변경
});
console.log(updateMany.count); // 수정된 개수
```

### DELETE - 게시글 삭제
```javascript
// 특정 게시글 삭제 (관련 댓글도 자동 삭제)
const deletedPost = await prisma.post.delete({
  where: { id: 1 },
});

// 여러 게시글 삭제
const deleteMany = await prisma.post.deleteMany({
  where: { author: "홍길동" },
});
console.log(deleteMany.count); // 삭제된 개수
```

## Comment (댓글) CRUD 작업

### CREATE - 댓글 작성
```javascript
const newComment = await prisma.comment.create({
  data: {
    content: "좋은 글입니다!",
    author: "이순신",
    postId: 1, // 게시글 ID
  },
});
```

### READ - 댓글 조회

#### 특정 게시글의 댓글 조회
```javascript
const post = await prisma.post.findUnique({
  where: { id: 1 },
  include: {
    comments: {
      orderBy: { createdAt: "asc" }, // 오래된 순서
    },
  },
});

// post.comments에 모든 댓글 포함
```

#### 댓글 직접 조회
```javascript
const comments = await prisma.comment.findMany({
  where: { postId: 1 },
  orderBy: { createdAt: "asc" },
});

// 댓글 정보와 게시글 정보 함께 조회
const commentWithPost = await prisma.comment.findUnique({
  where: { id: 1 },
  include: { post: true },
});
```

### UPDATE - 댓글 수정
```javascript
const updatedComment = await prisma.comment.update({
  where: { id: 1 },
  data: {
    content: "수정된 댓글 내용",
  },
});
```

### DELETE - 댓글 삭제
```javascript
const deletedComment = await prisma.comment.delete({
  where: { id: 1 },
});

// 특정 게시글의 모든 댓글 삭제
const deletePostComments = await prisma.comment.deleteMany({
  where: { postId: 1 },
});
```

## 트랜잭션 처리

### 여러 작업을 하나의 트랜잭션으로 처리
```javascript
const result = await prisma.$transaction(async (tx) => {
  // 게시글 생성
  const post = await tx.post.create({
    data: {
      title: "새 게시글",
      content: "내용",
      author: "작성자",
    },
  });

  // 댓글 생성
  const comment = await tx.comment.create({
    data: {
      content: "댓글",
      author: "댓글작성자",
      postId: post.id,
    },
  });

  return { post, comment };
});
// 만약 중간에 에러가 발생하면 모든 작업이 롤백됨
```

## 연결 종료

```javascript
// 프로그램 종료 시 연결 해제
await prisma.$disconnect();
```

## Express.js에서의 사용 예시

### 게시글 목록 API
```javascript
app.get("/api/posts", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = 10;

    const posts = await prisma.post.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { comments: true },
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.post.count();

    res.json({
      data: posts,
      total,
      page,
      pageSize,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### 게시글 상세 조회 API
```javascript
app.get("/api/posts/:id", async (req, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        comments: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!post) {
      return res.status(404).json({ error: "게시글을 찾을 수 없습니다." });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### 게시글 작성 API
```javascript
app.post("/api/posts", async (req, res) => {
  try {
    const { title, content, author } = req.body;

    if (!title || !content || !author) {
      return res.status(400).json({ error: "필수 필드가 누락되었습니다." });
    }

    const post = await prisma.post.create({
      data: { title, content, author },
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### 게시글 수정 API
```javascript
app.put("/api/posts/:id", async (req, res) => {
  try {
    const { title, content } = req.body;
    const postId = parseInt(req.params.id);

    const post = await prisma.post.update({
      where: { id: postId },
      data: { title, content },
    });

    res.json(post);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "게시글을 찾을 수 없습니다." });
    }
    res.status(500).json({ error: error.message });
  }
});
```

### 게시글 삭제 API
```javascript
app.delete("/api/posts/:id", async (req, res) => {
  try {
    const postId = parseInt(req.params.id);

    await prisma.post.delete({
      where: { id: postId },
    });

    res.json({ message: "게시글이 삭제되었습니다." });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "게시글을 찾을 수 없습니다." });
    }
    res.status(500).json({ error: error.message });
  }
});
```

## 에러 처리

### Prisma 에러 코드
- `P2025`: 레코드를 찾을 수 없음
- `P2002`: Unique 제약 위반
- `P2003`: 외래 키 제약 위반
- `P2014`: 관계 제약 위반

```javascript
try {
  await prisma.post.delete({ where: { id: 999 } });
} catch (error) {
  if (error.code === "P2025") {
    console.log("게시글이 없습니다.");
  } else {
    console.log("데이터베이스 오류:", error);
  }
}
```
