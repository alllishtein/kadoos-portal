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
      className="border border-dashed border-ink/30 bg-paper/60 px-4 py-6 text-center"
    >
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-xs leading-6 text-ink-soft">{description}</p>
    </div>
  );
}
