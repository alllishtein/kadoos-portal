"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  addFinanceNoteAction,
  deleteFinanceFileAction,
  updateFinanceNoteAction,
  uploadFinanceFileAction,
  voidTransactionAction,
} from "@/lib/actions/financial";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { TRANSACTION_EVENT_LABELS_FA } from "@/lib/constants/finance";
import type { TransactionEventType } from "@prisma/client";

type Note = {
  id: string;
  body: string;
  createdAt: Date | string;
  author: { name: string | null; mobile: string };
};

type FileItem = {
  id: string;
  fileName: string;
  sizeBytes: number;
};

type EventItem = {
  id: string;
  type: TransactionEventType;
  meta: unknown;
  createdAt: Date | string;
  actor: { name: string | null; mobile: string } | null;
};

type Props = {
  transactionId: string;
  voided: boolean;
  readOnly?: boolean;
  notes: Note[];
  files: FileItem[];
  events: EventItem[];
};

export function TransactionPanels({
  transactionId,
  voided,
  readOnly = false,
  notes,
  files,
  events,
}: Props) {
  const router = useRouter();
  const [noteBody, setNoteBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [voidConfirmOpen, setVoidConfirmOpen] = useState(false);
  const editable = !voided && !readOnly;

  async function onAddNote(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    try {
      const result = await addFinanceNoteAction(transactionId, noteBody);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setNoteBody("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function onSaveNote(noteId: string) {
    setLoading(true);
    setError(undefined);
    try {
      const result = await updateFinanceNoteAction(
        transactionId,
        noteId,
        editBody,
      );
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

  async function onUpload(fileList: FileList | null) {
    if (!fileList?.[0]) return;
    setLoading(true);
    setError(undefined);
    try {
      const form = new FormData();
      form.set("file", fileList[0]);
      const result = await uploadFinanceFileAction(transactionId, form);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function onDeleteFile(fileId: string) {
    setLoading(true);
    setError(undefined);
    try {
      const result = await deleteFinanceFileAction(transactionId, fileId);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function onVoid() {
    setLoading(true);
    setError(undefined);
    try {
      const result = await voidTransactionAction(transactionId);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setVoidConfirmOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {error ? <Alert tone="error">{error}</Alert> : null}

      {editable ? (
        <div className="border border-signal/30 p-4">
          <p className="text-sm text-ink-soft">
            ابطال تراکنش برگشت‌ناپذیر است و از گزارش‌ها حذف می‌شود.
          </p>
          <Button
            type="button"
            variant="danger"
            className="mt-3"
            loading={loading}
            onClick={() => setVoidConfirmOpen(true)}
          >
            ابطال تراکنش
          </Button>
          <ConfirmDialog
            open={voidConfirmOpen}
            onClose={() => {
              if (!loading) setVoidConfirmOpen(false);
            }}
            message="ابطال برگشت‌ناپذیر است. ادامه می‌دهید؟"
            confirmLabel="ابطال تراکنش"
            tone="destructive"
            loading={loading}
            onConfirm={() => void onVoid()}
          />
        </div>
      ) : voided ? (
        <Alert tone="error" title="ابطال‌شده">
          این تراکنش ابطال شده و فقط خواندنی است.
        </Alert>
      ) : (
        <Alert tone="info" title="فقط خواندنی">
          این سند از حقوق ایجاد شده است؛ تغییر یا ابطال آن فقط از مسیر اجرای
          حقوق مجاز است.
        </Alert>
      )}

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// NOTES"}</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {notes.map((note) => (
            <li key={note.id} className="border border-ink/10 p-3 text-sm">
              <p className="text-xs text-ink-soft">
                {note.author.name ?? note.author.mobile}
              </p>
              {editingId === note.id ? (
                <div className="mt-2 flex flex-col gap-2">
                  <textarea
                    className="border border-ink/25 bg-paper px-2 py-1 text-sm"
                    rows={3}
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    loading={loading}
                    onClick={() => void onSaveNote(note.id)}
                  >
                    ذخیره
                  </Button>
                </div>
              ) : (
                <>
                  <p className="mt-1 whitespace-pre-wrap">{note.body}</p>
                  {editable ? (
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
          ))}
        </ul>
        {editable ? (
          <form onSubmit={onAddNote} className="mt-3 flex flex-col gap-2">
            <textarea
              className="border border-ink/25 bg-paper px-3 py-2 text-sm"
              rows={3}
              required
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="یادداشت داخلی…"
            />
            <Button type="submit" loading={loading} className="self-start">
              افزودن یادداشت
            </Button>
          </form>
        ) : null}
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="font-mono text-[10px] text-ink-soft">{"// FILES"}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {files.map((file) => (
            <li key={file.id} className="flex justify-between gap-2 border border-ink/10 px-3 py-2">
              <a
                href={`/api/admin/financial/files/${file.id}`}
                className="underline"
              >
                {file.fileName}
              </a>
              {editable ? (
                <button
                  type="button"
                  className="text-xs text-signal"
                  onClick={() => void onDeleteFile(file.id)}
                >
                  حذف
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        {editable ? (
          <input
            type="file"
            className="mt-3 block w-full text-sm"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            disabled={loading}
            onChange={(e) => void onUpload(e.target.files)}
          />
        ) : null}
      </section>

      <section className="border border-ink/20 p-4">
        <h2 className="mb-3 font-mono text-[10px] text-ink-soft">{"// TIMELINE"}</h2>
        <ol className="flex flex-col border border-ink/15">
          {events.map((event, index) => (
            <li
              key={event.id}
              className="border-b border-ink/10 px-3 py-2 last:border-b-0 text-sm"
            >
              <div className="flex justify-between gap-2">
                <span>
                  <span className="me-2 font-mono text-[10px] text-ink-soft" data-latin-nums="true">
                    E-{String(index + 1).padStart(2, "0")}
                  </span>
                  {TRANSACTION_EVENT_LABELS_FA[event.type]}
                </span>
                <time className="font-mono text-[10px] text-ink-soft" data-latin-nums="true">
                  {new Intl.DateTimeFormat("fa-IR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(event.createdAt))}
                </time>
              </div>
              <p className="text-xs text-ink-soft">
                {event.actor?.name ?? event.actor?.mobile ?? "—"}
              </p>
              {event.meta ? (
                <p className="mt-1 overflow-x-auto font-mono text-[10px] text-ink-soft" data-latin-nums="true">
                  {JSON.stringify(event.meta)}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
