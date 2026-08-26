import express from "express";
import cors from "cors";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import prisma from "./prisma/client.js";

const app = express();
const PORT = process.env.PORT || 8000;

// Swagger 설정
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "게시판 API",
      version: "1.0.0",
      description: "게시글 및 댓글 관리 API",
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: "Local server",
      },
    ],
  },
  apis: ["./backend.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Middleware 설정
app.use(express.json());
app.use(cors({
  origin: ["http://localhost:8000", "http://localhost:5173", "http://127.0.0.1:8000", "http://127.0.0.1:5501"],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  credentials: true,
}));

// Swagger UI 설정
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 요청 로깅 미들웨어
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log("Body:", req.body);
  }
  next();
});

// ==================== POST 관련 API ====================

/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: 게시글 목록 조회
 *     description: 페이징을 포함한 게시글 목록 조회
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: 페이지 번호
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: 페이지당 게시글 수
 *     responses:
 *       200:
 *         description: 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                 pagination:
 *                   type: object
 */
app.get("/api/posts", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { comments: true },
      }),
      prisma.post.count(),
    ]);

    res.json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({
      success: false,
      error: "게시글 목록 조회 실패",
    });
  }
});

/**
 * @swagger
 * /api/posts/{id}:
 *   get:
 *     summary: 게시글 상세 조회
 *     description: 댓글을 포함한 게시글 상세 정보 조회
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 성공
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
app.get("/api/posts/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },
      include: {
        comments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "게시글을 찾을 수 없습니다.",
      });
    }

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({
      success: false,
      error: "게시글 조회 실패",
    });
  }
});

/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: 게시글 작성
 *     description: 새로운 게시글 작성
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               author:
 *                 type: string
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: 생성 성공
 *       400:
 *         description: 유효하지 않은 입력
 */
app.post("/api/posts", async (req, res) => {
  try {
    const { title, content, author } = req.body;

    // 필수 필드 검증
    if (!title || !content || !author) {
      return res.status(400).json({
        success: false,
        error: "title, content, author는 필수입니다.",
      });
    }

    // 필드 길이 검증
    if (title.trim().length === 0 || title.length > 255) {
      return res.status(400).json({
        success: false,
        error: "제목은 1자 이상 255자 이하여야 합니다.",
      });
    }

    if (content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "내용은 필수입니다.",
      });
    }

    if (author.trim().length === 0 || author.length > 100) {
      return res.status(400).json({
        success: false,
        error: "작성자는 1자 이상 100자 이하여야 합니다.",
      });
    }

    const post = await prisma.post.create({
      data: {
        title: title.trim(),
        content: content.trim(),
        author: author.trim(),
      },
      include: { comments: true },
    });

    res.status(201).json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({
      success: false,
      error: "게시글 작성 실패",
    });
  }
});

/**
 * @swagger
 * /api/posts/{id}:
 *   put:
 *     summary: 게시글 수정
 *     description: 기존 게시글 수정
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: 수정 성공
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
app.put("/api/posts/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    // 게시글 존재 여부 확인
    const existingPost = await prisma.post.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        error: "게시글을 찾을 수 없습니다.",
      });
    }

    // 필수 필드 검증
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: "title과 content는 필수입니다.",
      });
    }

    if (title.trim().length === 0 || title.length > 255) {
      return res.status(400).json({
        success: false,
        error: "제목은 1자 이상 255자 이하여야 합니다.",
      });
    }

    if (content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "내용은 필수입니다.",
      });
    }

    const updatedPost = await prisma.post.update({
      where: { id: parseInt(id) },
      data: {
        title: title.trim(),
        content: content.trim(),
      },
      include: { comments: true },
    });

    res.json({
      success: true,
      data: updatedPost,
    });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({
      success: false,
      error: "게시글 수정 실패",
    });
  }
});

/**
 * @swagger
 * /api/posts/{id}:
 *   delete:
 *     summary: 게시글 삭제
 *     description: 게시글 삭제 (댓글도 함께 삭제)
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 삭제 성공
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
app.delete("/api/posts/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 게시글 존재 여부 확인
    const existingPost = await prisma.post.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingPost) {
      return res.status(404).json({
        success: false,
        error: "게시글을 찾을 수 없습니다.",
      });
    }

    const deletedPost = await prisma.post.delete({
      where: { id: parseInt(id) },
    });

    res.json({
      success: true,
      data: {
        message: "게시글이 삭제되었습니다.",
        id: deletedPost.id,
      },
    });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({
      success: false,
      error: "게시글 삭제 실패",
    });
  }
});

// ==================== Comment 관련 API ====================

/**
 * @swagger
 * /api/posts/{id}/comments:
 *   get:
 *     summary: 댓글 목록 조회
 *     description: 특정 게시글의 댓글 목록 조회
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 성공
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
app.get("/api/posts/:id/comments", async (req, res) => {
  try {
    const { id } = req.params;

    // 게시글 존재 여부 확인
    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "게시글을 찾을 수 없습니다.",
      });
    }

    const comments = await prisma.comment.findMany({
      where: { postId: parseInt(id) },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: comments,
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({
      success: false,
      error: "댓글 조회 실패",
    });
  }
});

/**
 * @swagger
 * /api/posts/{id}/comments:
 *   post:
 *     summary: 댓글 작성
 *     description: 특정 게시글에 댓글 작성
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               author:
 *                 type: string
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: 생성 성공
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
app.post("/api/posts/:id/comments", async (req, res) => {
  try {
    const { id } = req.params;
    const { content, author } = req.body;

    // 게시글 존재 여부 확인
    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        error: "게시글을 찾을 수 없습니다.",
      });
    }

    // 필수 필드 검증
    if (!content || !author) {
      return res.status(400).json({
        success: false,
        error: "content와 author는 필수입니다.",
      });
    }

    if (content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "댓글 내용은 필수입니다.",
      });
    }

    if (author.trim().length === 0 || author.length > 100) {
      return res.status(400).json({
        success: false,
        error: "작성자는 1자 이상 100자 이하여야 합니다.",
      });
    }

    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        author: author.trim(),
        postId: parseInt(id),
      },
    });

    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    console.error("Error creating comment:", error);
    res.status(500).json({
      success: false,
      error: "댓글 작성 실패",
    });
  }
});

/**
 * @swagger
 * /api/comments/{id}:
 *   delete:
 *     summary: 댓글 삭제
 *     description: 댓글 삭제
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 삭제 성공
 *       404:
 *         description: 댓글을 찾을 수 없음
 */
app.delete("/api/comments/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 댓글 존재 여부 확인
    const comment = await prisma.comment.findUnique({
      where: { id: parseInt(id) },
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        error: "댓글을 찾을 수 없습니다.",
      });
    }

    const deletedComment = await prisma.comment.delete({
      where: { id: parseInt(id) },
    });

    res.json({
      success: true,
      data: {
        message: "댓글이 삭제되었습니다.",
        id: deletedComment.id,
      },
    });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({
      success: false,
      error: "댓글 삭제 실패",
    });
  }
});

// ==================== Health Check ====================

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// ==================== 404 처리 ====================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "요청한 엔드포인트를 찾을 수 없습니다.",
  });
});

// ==================== 에러 처리 미들웨어 ====================

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "서버 오류가 발생했습니다.",
  });
});

// ==================== 서버 시작 ====================

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("Shutting down...");
  await prisma.$disconnect();
  process.exit(0);
});
