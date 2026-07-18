export default function AppLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col gap-6"
    >
      <span className="sr-only">در حال بارگذاری…</span>
      <div
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
      >
        <div className="border-b border-ink/15 pb-3">
          <div className="h-3 w-28 bg-ink/10" />
          <div className="mt-3 h-7 w-48 bg-ink/10" />
          <div className="mt-2 h-4 w-72 max-w-full bg-ink/10" />
        </div>
        <div className="mt-6 space-y-3 border border-ink/15 p-4">
          <div className="h-4 w-40 bg-ink/10" />
          <div className="h-4 w-full bg-ink/10" />
          <div className="h-4 w-5/6 bg-ink/10" />
          <div className="h-4 w-2/3 bg-ink/10" />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-24 border border-ink/15 bg-ink/5" />
          <div className="h-24 border border-ink/15 bg-ink/5" />
        </div>
      </div>
    </div>
  );
}
