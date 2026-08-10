const skeletonCells = Array.from({ length: 6 }, (_, index) => index);

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col gap-6 sm:gap-7"
    >
      <span className="sr-only">در حال بارگذاری داشبورد…</span>

      <div
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
      >
        <div className="border-b border-ink/15 pb-3">
          <div className="h-3 w-24 bg-ink/10" />
          <div className="mt-3 h-7 w-40 bg-ink/10" />
          <div className="mt-2 h-4 w-64 max-w-full bg-ink/10" />
        </div>

        <div className="mt-6 border border-ink/15 border-s-[3px] border-s-line p-5 sm:p-6">
          <div className="h-3 w-16 bg-ink/10" />
          <div className="mt-3 h-7 w-48 max-w-full bg-ink/10" />
          <div className="mt-2 h-4 w-40 bg-ink/10" />
          <div className="mt-4 flex flex-wrap gap-2">
            <div className="h-5 w-20 bg-ink/10" />
            <div className="h-5 w-24 bg-ink/10" />
            <div className="h-5 w-16 bg-ink/10" />
          </div>
        </div>

        <div className="mt-6 space-y-4 border border-ink/12 border-s-[3px] border-s-blueprint p-4 sm:p-5">
          <div className="h-5 w-36 bg-ink/10" />
          <div className="h-4 w-64 max-w-full bg-ink/10" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {skeletonCells.map((cell) => (
              <div
                key={cell}
                className="min-h-28 space-y-3 border border-ink/12 border-s-[3px] border-s-ink/15 p-4"
              >
                <div className="h-3 w-10 bg-ink/10" />
                <div className="h-3 w-24 bg-ink/10" />
                <div className="h-6 w-20 bg-ink/10" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
