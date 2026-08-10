type Props = {
  title?: string;
  description: string;
};

export function DashboardEmptyState({
  title = "داده‌ای برای نمایش نیست",
  description,
}: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="border border-dashed border-ink/25 bg-gradient-to-b from-paper-dim/40 to-paper px-4 py-8 text-center"
    >
      <div
        className="mx-auto mb-3 size-8 border border-ink/15 bg-paper"
        aria-hidden="true"
      >
        <div className="m-2 size-4 border border-dashed border-ink/25" />
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-xs leading-6 text-ink-soft">
        {description}
      </p>
    </div>
  );
}
