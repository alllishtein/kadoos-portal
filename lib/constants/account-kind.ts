import type { AccountKind } from "@prisma/client";

/** Persian labels for User.accountKind (optional metadata, not RBAC). */
export const ACCOUNT_KIND_LABELS_FA: Record<AccountKind, string> = {
  ENGINEER: "مهندس",
  OWNER_BUILDER: "مالک / سازنده",
  EMPLOYEE: "کارمند",
};
