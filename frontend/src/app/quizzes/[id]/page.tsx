"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  addAnswer,
  addQuestion,
  deleteQuestion,
  getQuiz,
  setCorrectAnswer,
  type QuizDetails,
} from "../../../lib/api";

type Answer = { id: string; text: string; isCorrect: boolean };

export default function QuizPage() {
  const params = useParams() as Record<string, string | string[] | undefined>;
  const rawId = params.id;
  const quizId = Array.isArray(rawId) ? rawId[0] : rawId;

  const [data, setData] = useState<QuizDetails | null>(null);
  const [qText, setQText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function reload() {
    if (!quizId) return;
    setErr(null);
    try {
      const d = await getQuiz(quizId);
      setData(d);
    } catch (e: any) {
      setErr(e?.message || "Failed");
    }
  }

  useEffect(() => {
    void reload();
  }, [quizId]);

  async function onAddQuestion() {
    if (!quizId || busy) return;

    const t = qText.trim();
    if (!t) return;

    setBusy(true);
    setQText("");

    try {
      await addQuestion(quizId, t);
      await reload();
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function onDeleteQuestion(questionId: string) {
    if (!quizId || busy) return;

    setBusy(true);
    try {
      await deleteQuestion(quizId, questionId);
      await reload();
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function onAddAnswer(questionId: string, text: string) {
    if (!quizId || busy) return;

    const t = text.trim();
    if (!t) return;

    setBusy(true);
    try {
      await addAnswer(quizId, questionId, t, false);
      await reload();
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function onSetCorrect(questionId: string, answerId: string) {
    if (!quizId || busy) return;

    setBusy(true);
    try {
      await setCorrectAnswer(quizId, questionId, answerId);
      await reload();
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  if (!quizId) {
    return (
      <main style={{ padding: 24 }}>
        <p style={{ color: "crimson" }}>Missing quiz id in URL</p>
        <Link href="/quizzes">Back</Link>
      </main>
    );
  }

  if (err) {
    return (
      <main style={{ padding: 24 }}>
        <p style={{ color: "crimson" }}>{err}</p>
        <Link href="/quizzes">Back</Link>
      </main>
    );
  }

  if (!data) {
    return <main style={{ padding: 24 }}>Loading...</main>;
  }

  return (
    <main style={{ padding: 24 }}>
      <Link href="/quizzes">Back</Link>

      <h1 style={{ marginTop: 12 }}>{data.title}</h1>

      <h2 style={{ marginTop: 24 }}>Add question</h2>
      <input
        value={qText}
        onChange={(e) => setQText(e.target.value)}
        style={{ width: 520 }}
        placeholder="Question text"
        disabled={busy}
      />
      <button onClick={onAddQuestion} style={{ marginLeft: 8 }} disabled={busy}>
        Add
      </button>

      <h2 style={{ marginTop: 24 }}>Questions</h2>

      {data.questions.length === 0 && <p>No questions yet</p>}

      {data.questions.map((q: any) => {
        const answers: Answer[] = Array.isArray(q.answers) ? q.answers : [];
        const questionText: string = q.text ?? q.prompt ?? "";

        return (
          <div
            key={q.id}
            style={{
              border: "1px solid #ddd",
              padding: 12,
              marginTop: 12,
              maxWidth: 700,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{questionText}</strong>
              <button onClick={() => onDeleteQuestion(q.id)} disabled={busy}>
                Delete
              </button>
            </div>

            <AnswersBlock
              questionId={q.id}
              answers={answers}
              onAddAnswer={onAddAnswer}
              onSetCorrect={onSetCorrect}
              busy={busy}
            />
          </div>
        );
      })}
    </main>
  );
}

function AnswersBlock(props: {
  questionId: string;
  answers: Answer[];
  onAddAnswer: (questionId: string, text: string) => Promise<void>;
  onSetCorrect: (questionId: string, answerId: string) => Promise<void>;
  busy: boolean;
}) {
  const [aText, setAText] = useState("");

  async function add() {
    const t = aText.trim();
    if (!t) return;

    setAText("");
    await props.onAddAnswer(props.questionId, t);
  }

  const answers = Array.isArray(props.answers) ? props.answers : [];

  return (
    <div style={{ marginTop: 12 }}>
      <div>
        <input
          value={aText}
          onChange={(e) => setAText(e.target.value)}
          style={{ width: 420 }}
          placeholder="Answer text"
          disabled={props.busy}
        />
        <button onClick={add} style={{ marginLeft: 8 }} disabled={props.busy}>
          Add answer
        </button>
      </div>

      {answers.length === 0 ? (
        <p style={{ marginTop: 10 }}>No answers yet</p>
      ) : (
        <ul style={{ marginTop: 10 }}>
          {answers.map((a) => (
            <li key={a.id} style={{ marginTop: 6 }}>
              <label style={{ cursor: "pointer" }}>
                <input
                  type="radio"
                  name={`correct-${props.questionId}`}
                  checked={!!a.isCorrect}
                  onChange={() => props.onSetCorrect(props.questionId, a.id)}
                  disabled={props.busy}
                />{" "}
                {a.text} {a.isCorrect ? "(correct)" : ""}
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
