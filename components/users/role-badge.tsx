import type { Role } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";

type Props = {
  role: Role;
  className?: string;
};

export function RoleBadge({ role, className }: Props) {
  return (
    <Badge className={className} code={role}>
      {ROLE_LABELS_FA[role]}
    </Badge>
  );
}
