const skeletonCells = Array.from({ length: 6 }, (_, index) => index);

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col gap-8"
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

        <div className="mt-8 grid grid-cols-1 border border-ink/20 md:grid-cols-2">
          <div className="space-y-3 border-b border-ink/20 p-4 md:border-b-0 md:border-e">
            <div className="h-3 w-12 bg-ink/10" />
            <div className="h-4 w-20 bg-ink/10" />
            <div className="h-5 w-28 bg-ink/10" />
          </div>
          <div className="space-y-3 p-4">
            <div className="h-3 w-12 bg-ink/10" />
            <div className="h-4 w-32 bg-ink/10" />
            <div className="h-6 w-48 max-w-full bg-ink/10" />
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="h-5 w-36 bg-ink/10" />
          <div className="grid grid-cols-1 border border-ink/20 sm:grid-cols-2 md:grid-cols-3">
            {skeletonCells.map((cell) => (
              <div
                key={cell}
                className="min-h-28 space-y-3 border-b border-e border-ink/10 p-4"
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
