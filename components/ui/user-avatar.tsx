import { avatarPublicPath } from "@/lib/services/profile/dto";
import { cn } from "@/lib/utils/cn";

export type UserAvatarProps = {
  userId: string;
  name?: string | null;
  mobile?: string | null;
  hasAvatar?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_CLASS: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-16 w-16 text-lg",
};

export function avatarInitials(
  name?: string | null,
  mobile?: string | null,
): string {
  const trimmed = name?.trim();
  if (trimmed) {
    const parts = trimmed.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]!.slice(0, 1)}${parts[1]!.slice(0, 1)}`;
    }
    return trimmed.slice(0, 2);
  }
  if (mobile && mobile.length >= 2) {
    return mobile.slice(-2);
  }
  return "?";
}

export function UserAvatar({
  userId,
  name,
  mobile,
  hasAvatar = false,
  size = "md",
  className,
}: UserAvatarProps) {
  const initials = avatarInitials(name, mobile);
  const sizeClass = SIZE_CLASS[size];

  if (hasAvatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- authenticated private avatar URL
      <img
        src={avatarPublicPath(userId)}
        alt={name?.trim() || "آواتار"}
        className={cn(
          "shrink-0 rounded-full object-cover ring-1 ring-ink/15",
          sizeClass,
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-ink/10 font-medium text-ink ring-1 ring-ink/15",
        sizeClass,
        className,
      )}
      title={name?.trim() || mobile || undefined}
    >
      {initials}
    </span>
  );
}
