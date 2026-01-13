"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getQuizzes, deleteQuiz } from "../../lib/api";

type QuizItem = {
  id: string;
  title: string;
  questionCount: number;
};

export default function QuizzesPage() {
  const [items, setItems] = useState<QuizItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getQuizzes()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  async function onDelete(id: string) {
    const ok = confirm("Delete this quiz?");
    if (!ok) return;

    await deleteQuiz(id);
    setItems((prev) => prev.filter((q) => q.id !== id));
  }

  return (
    <main
      style={{
        padding: 24,
        maxWidth: 800,
        margin: "0 auto",
      }}
    >
      <h1 style={{ fontSize: 32, marginBottom: 16 }}>Quizzes</h1>

      <Link href="/create">
        <button
          style={{
            background: "#16a34a",
            color: "white",
            border: "none",
            padding: "10px 16px",
            borderRadius: 8,
            cursor: "pointer",
            marginBottom: 24,
          }}
        >
          + Create quiz
        </button>
      </Link>

      {loading && <p>Loading...</p>}

      {!loading && items.length === 0 && (
        <p style={{ color: "#555" }}>No quizzes yet</p>
      )}

      <div style={{ marginTop: 16 }}>
        {items.map((q) => (
          <div
            key={q.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: 16,
              marginBottom: 12,
              background: "#fff",
              borderRadius: 10,
              boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
            }}
          >
            <div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{q.title}</div>
              <div style={{ fontSize: 14, color: "#555" }}>
                Questions: {q.questionCount}
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <Link href={`/quizzes/${q.id}`}>
                <button
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    border: "1px solid #ccc",
                    cursor: "pointer",
                  }}
                >
                  View
                </button>
              </Link>

              <Link href={`/quizzes/${q.id}/play`}>
                <button
                  style={{
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  Play
                </button>
              </Link>

              <button
                onClick={() => onDelete(q.id)}
                style={{
                  background: "#ef4444",
                  color: "white",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
