const resultRows = Array.from({ length: 6 }, (_, index) => index);

export default function SearchLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col gap-6"
    >
      <span className="sr-only">در حال بارگذاری جستجو…</span>
      <div
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
      >
        <div className="border-b border-ink/15 pb-3">
          <div className="h-3 w-32 bg-ink/10" />
          <div className="mt-3 h-7 w-44 bg-ink/10" />
          <div className="mt-2 h-4 w-80 max-w-full bg-ink/10" />
        </div>
        <div className="mt-6 h-16 border border-ink/15 bg-ink/5" />
        <div className="mt-6 border border-ink/15">
          {resultRows.map((row) => (
            <div
              key={row}
              className="grid min-h-20 gap-3 border-b border-ink/10 p-3 last:border-b-0 sm:grid-cols-[4rem_1fr]"
            >
              <div className="h-5 w-14 bg-ink/10" />
              <div>
                <div className="h-4 w-40 bg-ink/10" />
                <div className="mt-2 h-3 w-64 max-w-full bg-ink/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
