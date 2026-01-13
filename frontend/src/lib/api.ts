const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type QuizListItem = {
  id: string;
  title: string;
  questionCount: number;
};

export type QuizDetails = {
  id: string;
  title: string;
  questions: {
    id: string;
    text: string;
    answers: { id: string; text: string; isCorrect: boolean }[];
  }[];
};

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${path} ${text}`);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getQuizzes(): Promise<QuizListItem[]> {
  return http<QuizListItem[]>("/quizzes");
}

export async function createQuiz(title: string): Promise<{ id: string }> {
  return http<{ id: string }>("/quizzes", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export async function deleteQuiz(id: string): Promise<void> {
  return http<void>(`/quizzes/${id}`, { method: "DELETE" });
}

export async function getQuiz(id: string): Promise<QuizDetails> {
  return http<QuizDetails>(`/quizzes/${id}`);
}

export async function addQuestion(
  quizId: string,
  text: string
): Promise<{ id: string }> {
  return http<{ id: string }>(`/quizzes/${quizId}/questions`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export async function deleteQuestion(
  quizId: string,
  questionId: string
): Promise<void> {
  return http<void>(`/quizzes/${quizId}/questions/${questionId}`, {
    method: "DELETE",
  });
}

export async function addAnswer(
  quizId: string,
  questionId: string,
  text: string,
  isCorrect: boolean
): Promise<{ id: string }> {
  return http<{ id: string }>(
    `/quizzes/${quizId}/questions/${questionId}/answers`,
    {
      method: "POST",
      body: JSON.stringify({ text, isCorrect }),
    }
  );
}

export async function setCorrectAnswer(
  quizId: string,
  questionId: string,
  answerId: string
): Promise<void> {
  return http<void>(
    `/quizzes/${quizId}/questions/${questionId}/answers/${answerId}/correct`,
    { method: "PUT" }
  );
}
