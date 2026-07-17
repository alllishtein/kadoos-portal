import { Badge } from "@/components/ui/badge";
import {
  AUDIT_MODULE_LABELS_FA,
  type AuditModule,
} from "@/lib/services/audit/dto";

const MODULE_STYLES: Record<AuditModule, string> = {
  TICKETS: "border-blueprint/30 bg-blueprint/5",
  RECRUITMENT: "border-line/50 bg-line/10",
  FINANCE: "border-signal/35 bg-signal/5",
  OPERATIONS: "border-ink/30 bg-paper-dim",
  PAYROLL: "border-blueprint/40 bg-blueprint/10",
};

export function AuditEventBadge({ module }: { module: AuditModule }) {
  return (
    <Badge code={module} className={MODULE_STYLES[module]}>
      {AUDIT_MODULE_LABELS_FA[module]}
    </Badge>
  );
}
