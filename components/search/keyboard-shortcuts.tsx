type KeyboardShortcutsProps = {
  compact?: boolean;
};

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="min-w-6 border border-ink/20 bg-paper-dim/60 px-1.5 py-0.5 text-center font-mono text-[10px] text-ink-soft">
      {children}
    </kbd>
  );
}

export function KeyboardShortcuts({
  compact = false,
}: KeyboardShortcutsProps) {
  if (compact) {
    return (
      <span className="hidden items-center gap-1 sm:inline-flex" dir="ltr">
        <Key>⌘/Ctrl</Key>
        <Key>K</Key>
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-ink-soft">
      <span className="flex items-center gap-1">
        <Key>↑↓</Key>
        پیمایش
      </span>
      <span className="flex items-center gap-1">
        <Key>Enter</Key>
        باز کردن
      </span>
      <span className="flex items-center gap-1">
        <Key>Esc</Key>
        بستن
      </span>
    </div>
  );
}
