"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getQuiz } from "@/lib/api";

type Answer = {
  id: string;
  text: string;
  isCorrect: boolean;
};

type Question = {
  id: string;
  text: string;
  answers: Answer[];
};

type Quiz = {
  id: string;
  title: string;
  questions: Question[];
};

export default function PlayQuizPage() {
  const params = useParams<{ id: string }>();
  const quizId = params.id;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    if (!quizId) return;
    getQuiz(quizId).then(setQuiz);
  }, [quizId]);

  const total = useMemo(() => quiz?.questions.length ?? 0, [quiz]);

  function submitQuiz() {
    if (!quiz) return;

    let correct = 0;

    quiz.questions.forEach((q) => {
      const selectedAnswerId = selected[q.id];
      const answer = q.answers.find((a) => a.id === selectedAnswerId);
      if (answer?.isCorrect) correct++;
    });

    setScore(correct);
    setSubmitted(true);
  }

  function resetQuiz() {
    setSelected({});
    setSubmitted(false);
    setScore(null);
  }

  if (!quiz) {
    return <main style={{ padding: 24 }}>Loading...</main>;
  }

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <Link href={`/quizzes/${quiz.id}`}>← Back</Link>

      <h1 style={{ marginTop: 14, marginBottom: 18 }}>{quiz.title}</h1>

<div
  style={{
    marginTop: 32,
    display: "flex",
    gap: 12,
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
  }}
>
  <div style={{ display: "flex", gap: 12 }}>
    <button
      onClick={submitQuiz}
      disabled={submitted}
      style={{
        padding: "12px 20px",
        borderRadius: 12,
        border: "none",
        background: submitted ? "#cbd5e1" : "#2563eb",
        color: "white",
        fontWeight: 700,
        fontSize: 16,
        cursor: submitted ? "not-allowed" : "pointer",
      }}
    >
      Check answers
    </button>

    <button
      onClick={resetQuiz}
      style={{
        padding: "12px 20px",
        borderRadius: 12,
        border: "1px solid #cbd5e1",
        background: "white",
        color: "#1f2937",
        fontWeight: 600,
        fontSize: 16,
        cursor: "pointer",
      }}
    >
      Try again
    </button>
  </div>

  {submitted && (
    <div
      style={{
        padding: "12px 20px",
        borderRadius: 12,
        border: "1px solid #93c5fd",
        background: "#eff6ff",
        fontWeight: 800,
        fontSize: 18,
      }}
    >
      Result: {score} / {total}
    </div>
  )}
</div>


      <div style={{ marginTop: 18 }}>
        {quiz.questions.map((q, index) => (
          <div
            key={q.id}
            style={{
              border: "1px solid #eee",
              background: "white",
              padding: 16,
              marginTop: 14,
              borderRadius: 12,
              boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ fontWeight: 800 }}>
              {index + 1}. {q.text}
            </div>

            <ul style={{ marginTop: 10, listStyle: "none", paddingLeft: 0 }}>
              {q.answers.map((a) => {
                const picked = selected[q.id] === a.id;

                const bg =
                  submitted && a.isCorrect
                    ? "#EAFBEA"
                    : submitted && picked && !a.isCorrect
                    ? "#FFECEC"
                    : "transparent";

                const border =
                  submitted && a.isCorrect
                    ? "1px solid #9AE6B4"
                    : submitted && picked && !a.isCorrect
                    ? "1px solid #FEB2B2"
                    : "1px solid #e6e6e6";

                return (
                  <li key={a.id} style={{ marginTop: 8 }}>
                    <label
                      style={{
                        display: "flex",
                        gap: 10,
                        alignItems: "center",
                        padding: "10px 12px",
                        borderRadius: 10,
                        background: bg,
                        border,
                        cursor: submitted ? "default" : "pointer",
                        userSelect: "none",
                      }}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={a.id}
                        checked={picked}
                        disabled={submitted}
                        onChange={() =>
                          setSelected((prev) => ({
                            ...prev,
                            [q.id]: a.id,
                          }))
                        }
                      />
                      <span style={{ flex: 1 }}>{a.text}</span>

                      {submitted && a.isCorrect && (
                        <span style={{ fontWeight: 800 }}>Correct</span>
                      )}
                      {submitted && picked && !a.isCorrect && (
                        <span style={{ fontWeight: 800 }}>Wrong</span>
                      )}
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </main>
  );
}
