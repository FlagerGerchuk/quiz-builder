import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const app = express();

const allowedOrigins = new Set([
  "http://localhost:3000",
  "http://172.19.80.1:3000",
]);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.has(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());

app.post("/quizzes", async (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) return res.status(400).json({ message: "Invalid payload" });

  try {
    const quiz = await prisma.quiz.create({
      data: { title },
    });

    res.status(201).json(quiz);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/quizzes", async (_req, res) => {
  const quizzes = await prisma.quiz.findMany({
    include: { questions: true },
    orderBy: { createdAt: "desc" },
  });

  res.json(
    quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      questionCount: q.questions.length,
    }))
  );
});

app.get("/quizzes/:id", async (req, res) => {
  const quizId = req.params.id;

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        include: {
          answers: true,
        },
      },
    },
  });

  if (!quiz) return res.status(404).json({ message: "Not found" });

  res.json({
    id: quiz.id,
    title: quiz.title,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      text: q.text,
      answers: q.answers.map((a) => ({
        id: a.id,
        text: a.text,
        isCorrect: a.isCorrect,
      })),
    })),
  });
});

app.delete("/quizzes/:id", async (req, res) => {
  const quizId = req.params.id;

  try {
    await prisma.quiz.delete({ where: { id: quizId } });
    res.status(204).send();
  } catch (e) {
    res.status(404).json({ message: "Not found" });
  }
});

app.post("/quizzes/:id/questions", async (req, res) => {
  const quizId = req.params.id;
  const text = String(req.body?.text ?? "").trim();

  if (!text) return res.status(400).json({ message: "Invalid payload" });

  const quiz = await prisma.quiz.findUnique({ where: { id: quizId } });
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });

  try {
    const question = await prisma.question.create({
      data: {
        quizId,
        text,
      },
      include: { answers: true },
    });

    res.status(201).json({
      id: question.id,
      text: question.text,
      answers: [],
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/quizzes/:id/questions/:questionId", async (req, res) => {
  const quizId = req.params.id;
  const questionId = req.params.questionId;

  const question = await prisma.question.findFirst({
    where: { id: questionId, quizId },
  });

  if (!question) return res.status(404).json({ message: "Not found" });

  await prisma.question.delete({ where: { id: questionId } });
  res.status(204).send();
});

app.post("/quizzes/:id/questions/:questionId/answers", async (req, res) => {
  const quizId = req.params.id;
  const questionId = req.params.questionId;

  const text = String(req.body?.text ?? "").trim();
  const isCorrect = Boolean(req.body?.isCorrect ?? false);

  if (!text) return res.status(400).json({ message: "Invalid payload" });

  const question = await prisma.question.findFirst({
    where: { id: questionId, quizId },
  });

  if (!question) return res.status(404).json({ message: "Question not found" });

  try {
    if (isCorrect) {
      await prisma.answer.updateMany({
        where: { questionId },
        data: { isCorrect: false },
      });
    }

    const answer = await prisma.answer.create({
      data: {
        questionId,
        text,
        isCorrect,
      },
    });

    res.status(201).json({
      id: answer.id,
      text: answer.text,
      isCorrect: answer.isCorrect,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

app.put(
  "/quizzes/:id/questions/:questionId/answers/:answerId/correct",
  async (req, res) => {
    const quizId = req.params.id;
    const questionId = req.params.questionId;
    const answerId = req.params.answerId;

    const question = await prisma.question.findFirst({
      where: { id: questionId, quizId },
    });

    if (!question) return res.status(404).json({ message: "Question not found" });

    const answer = await prisma.answer.findFirst({
      where: { id: answerId, questionId },
    });

    if (!answer) return res.status(404).json({ message: "Answer not found" });

    try {
      await prisma.answer.updateMany({
        where: { questionId },
        data: { isCorrect: false },
      });

      const updated = await prisma.answer.update({
        where: { id: answerId },
        data: { isCorrect: true },
      });

      res.json({
        id: updated.id,
        text: updated.text,
        isCorrect: updated.isCorrect,
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Server error" });
    }
  }
);

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
