"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createQuiz } from "../../lib/api";


export default function CreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSave() {
    const t = title.trim();
    if (!t) return;

    setSaving(true);
    setErr(null);

    try {
      const { id } = await createQuiz(t);
      router.push(`/quizzes/${id}`);
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Create quiz</h1>

      <label style={{ display: "block", marginTop: 12 }}>Title</label>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ width: 320 }}
      />

      <div style={{ marginTop: 12 }}>
        <button onClick={onSave} disabled={saving || !title.trim()}>
          {saving ? "Saving..." : "Save"}
        </button>
      </div>

      {err && <p style={{ marginTop: 12, color: "crimson" }}>{err}</p>}
    </main>
  );
}
