"use client";

import { useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { changeUserRoleAction } from "@/lib/actions/users";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";

type Props = {
  userId: string;
  currentRole: Role;
  userName: string;
  isSelf: boolean;
  departmentOpsCount: number;
  projectAssignsCount: number;
  open: boolean;
  onClose: () => void;
  assignableRoles: Role[];
};

export function RoleChangeDialog({
  userId,
  currentRole,
  userName,
  isSelf,
  departmentOpsCount,
  projectAssignsCount,
  open,
  onClose,
  assignableRoles,
}: Props) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(currentRole);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (role === currentRole) {
      setError("نقش تغییری نکرده است.");
      return;
    }
    if (
      !window.confirm(
        `نقش «${userName}» به «${ROLE_LABELS_FA[role]}» تغییر کند؟ دسترسی بلافاصله اعمال می‌شود.`,
      )
    ) {
      return;
    }

    setLoading(true);
    setError(undefined);
    const result = await changeUserRoleAction(userId, { role });
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    onClose();
    router.refresh();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-change-title"
    >
      <div className="w-full max-w-md border border-ink/30 bg-paper p-4 shadow-sm">
        <p className="font-mono text-[10px] tracking-wider text-line">
          {"// ROLE"}
        </p>
        <h3 id="role-change-title" className="mt-1 text-base font-semibold">
          تغییر نقش
        </h3>
        <p className="mt-1 text-sm text-ink-soft">{userName}</p>

        {isSelf && currentRole === "SUPER_ADMIN" ? (
          <Alert tone="info" className="mt-3" title="هشدار">
            تنزل نقش مدیر ارشد خودتان مجاز نیست.
          </Alert>
        ) : null}

        {departmentOpsCount > 0 || projectAssignsCount > 0 ? (
          <Alert tone="info" className="mt-3" title="عضویت‌های موجود">
            این کاربر {departmentOpsCount} عضویت اپراتوری و{" "}
            {projectAssignsCount} تخصیص پروژه دارد. تغییر نقش این عضویت‌ها را
            حذف نمی‌کند؛ اثر دسترسی همچنان توسط نقش جدید و قواعد هر ماژول
            تعیین می‌شود.
          </Alert>
        ) : null}

        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
          {error ? <Alert tone="error">{error}</Alert> : null}
          <FormField id="nextRole" label="نقش جدید">
            <select
              id="nextRole"
              className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              disabled={isSelf && currentRole === "SUPER_ADMIN"}
            >
              {assignableRoles.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS_FA[r]}
                </option>
              ))}
            </select>
          </FormField>
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              disabled={
                loading || (isSelf && currentRole === "SUPER_ADMIN")
              }
            >
              {loading ? "در حال اعمال…" : "تأیید تغییر نقش"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={loading}
              onClick={onClose}
            >
              انصراف
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
