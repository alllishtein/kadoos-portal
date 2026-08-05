"use client";

import { useId, useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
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
  const formId = useId();
  const [role, setRole] = useState<Role>(currentRole);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (role === currentRole) {
      setError("نقش تغییری نکرده است.");
      return;
    }
    setConfirmOpen(true);
  }

  async function applyRoleChange() {
    setLoading(true);
    setError(undefined);
    const result = await changeUserRoleAction(userId, { role });
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      setConfirmOpen(false);
      return;
    }
    setConfirmOpen(false);
    onClose();
    router.refresh();
  }

  return (
    <>
    <Dialog
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      closeOnDismiss={!loading && !confirmOpen}
      titleId="role-change-title"
      title={
        <>
          <span className="block font-mono text-[10px] font-normal tracking-wider text-line">
            {"// ROLE"}
          </span>
          <span className="mt-1 block">تغییر نقش</span>
        </>
      }
      description={userName}
      footer={
        <>
          <Button
            type="submit"
            form={formId}
            disabled={loading || (isSelf && currentRole === "SUPER_ADMIN")}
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
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} className="flex flex-col gap-4">
        {isSelf && currentRole === "SUPER_ADMIN" ? (
          <Alert tone="info" title="هشدار">
            تنزل نقش مدیر ارشد خودتان مجاز نیست.
          </Alert>
        ) : null}

        {departmentOpsCount > 0 || projectAssignsCount > 0 ? (
          <Alert tone="info" title="عضویت‌های موجود">
            این کاربر {departmentOpsCount} عضویت اپراتوری و{" "}
            {projectAssignsCount} تخصیص پروژه دارد. تغییر نقش این عضویت‌ها را
            حذف نمی‌کند؛ اثر دسترسی همچنان توسط نقش جدید و قواعد هر ماژول
            تعیین می‌شود.
          </Alert>
        ) : null}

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
      </form>
    </Dialog>
    <ConfirmDialog
      open={confirmOpen}
      onClose={() => {
        if (!loading) setConfirmOpen(false);
      }}
      message={`نقش «${userName}» به «${ROLE_LABELS_FA[role]}» تغییر کند؟ دسترسی بلافاصله اعمال می‌شود.`}
      confirmLabel="تأیید تغییر نقش"
      tone="destructive"
      loading={loading}
      onConfirm={() => void applyRoleChange()}
    />
    </>
  );
}
