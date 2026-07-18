import Link from "next/link";

export function PublicHeader() {
  return (
    <header className="flex items-center justify-between border-b border-ink/15 pb-4">
      <div>
        <p className="font-mono text-[10px] tracking-widest text-line" data-latin-nums="true">
          {"// KADOOS ENG"}
        </p>
        <Link href="/login" className="text-lg font-bold text-ink">
          گروه مهندسی کادوس
        </Link>
      </div>
      <Link
        href="/login"
        className="border border-ink/25 px-3 py-1.5 text-sm text-ink hover:bg-paper-dim"
      >
        ورود
      </Link>
    </header>
  );
}
