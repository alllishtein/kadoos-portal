"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { addNoteAction, updateNoteAction } from "@/lib/actions/recruitment-review";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type Note = {
  id: string;
  body: string;
  createdAt: Date | string;
  author: { name: string | null; mobile: string };
};

type Props = {
  submissionId: string;
  notes: Note[];
  readOnly: boolean;
};

export function NotesPanel({ submissionId, notes, readOnly }: Props) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    try {
      const result = await addNoteAction(submissionId, body);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setBody("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function onSaveEdit(noteId: string) {
    setLoading(true);
    setError(undefined);
    try {
      const result = await updateNoteAction(submissionId, noteId, editBody);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setEditingId(null);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <ul className="flex flex-col gap-2">
        {notes.length === 0 ? (
          <li className="text-sm text-ink-soft">یادداشتی نیست.</li>
        ) : (
          notes.map((note) => (
            <li key={note.id} className="border border-ink/10 p-3 text-sm">
              <p className="text-xs text-ink-soft">
                {note.author.name ?? note.author.mobile} ·{" "}
                {new Intl.DateTimeFormat("fa-IR", {
                  dateStyle: "short",
                  timeStyle: "short",
                }).format(new Date(note.createdAt))}
              </p>
              {editingId === note.id ? (
                <div className="mt-2 flex flex-col gap-2">
                  <textarea
                    className="w-full border border-ink/25 bg-paper px-2 py-1 text-sm"
                    rows={3}
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      loading={loading}
                      onClick={() => void onSaveEdit(note.id)}
                    >
                      ذخیره
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                    >
                      انصراف
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="mt-1 whitespace-pre-wrap">{note.body}</p>
                  {!readOnly ? (
                    <button
                      type="button"
                      className="mt-2 text-xs underline"
                      onClick={() => {
                        setEditingId(note.id);
                        setEditBody(note.body);
                      }}
                    >
                      ویرایش
                    </button>
                  ) : null}
                </>
              )}
            </li>
          ))
        )}
      </ul>
      {!readOnly ? (
        <form onSubmit={onAdd} className="flex flex-col gap-2">
          <textarea
            className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="یادداشت داخلی…"
            required
          />
          <Button type="submit" loading={loading} className="self-start">
            افزودن یادداشت
          </Button>
        </form>
      ) : null}
    </div>
  );
}
