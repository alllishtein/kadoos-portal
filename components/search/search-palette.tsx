"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

import { KeyboardShortcuts } from "./keyboard-shortcuts";

const SearchDialog = dynamic(
  () =>
    import("./search-dialog").then((mod) => ({ default: mod.SearchDialog })),
  { ssr: false },
);

export function SearchPalette() {
  const [open, setOpen] = useState(false);
  const [dialogReady, setDialogReady] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || (!event.metaKey && !event.ctrlKey)) {
        return;
      }
      event.preventDefault();
      setDialogReady(true);
      setOpen((current) => !current);
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDialogReady(true);
          setOpen(true);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex h-9 items-center gap-2 border border-ink/20 px-2.5 text-xs text-ink-soft hover:bg-paper-dim hover:text-ink sm:min-w-36 sm:justify-between"
      >
        <span className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="h-4 w-4"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <span className="hidden sm:inline">جستجو</span>
        </span>
        <KeyboardShortcuts compact />
      </button>
      {dialogReady ? <SearchDialog open={open} onClose={close} /> : null}
    </>
  );
}
