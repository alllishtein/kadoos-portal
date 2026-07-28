"use client";

type PresenceStatus = "ONLINE" | "OFFLINE";

type Props = {
  status: PresenceStatus;
  lastSeenAt: string;
  showLabel?: boolean;
  className?: string;
};

function formatPresenceLabel(status: PresenceStatus, lastSeenAt: string): string {
  if (status === "ONLINE") {
    return "آنلاین";
  }

  const diffMs = Date.now() - new Date(lastSeenAt).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60_000));
  if (minutes < 60) {
    return `${minutes} دقیقه پیش`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} ساعت پیش`;
  }

  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(lastSeenAt));
  } catch {
    return "آفلاین";
  }
}

export function MessengerPresenceBadge({
  status,
  lastSeenAt,
  showLabel = true,
  className = "",
}: Props) {
  const label = formatPresenceLabel(status, lastSeenAt);

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs text-ink-soft ${className}`}>
      <span
        className={`h-2 w-2 rounded-full ${
          status === "ONLINE" ? "bg-green-600" : "bg-ink-soft/40"
        }`}
        aria-hidden
      />
      {showLabel ? <span>{label}</span> : null}
    </span>
  );
}
