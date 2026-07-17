import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

type Props = {
  isActive: boolean;
  className?: string;
};

export function StatusBadge({ isActive, className }: Props) {
  return (
    <Badge
      className={cn(
        isActive ? "border-blueprint/40" : "border-ink/15 text-ink-soft",
        className,
      )}
    >
      {isActive ? "فعال" : "غیرفعال"}
    </Badge>
  );
}
