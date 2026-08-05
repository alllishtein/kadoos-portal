"use client";

import { useId, useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { promoteExternalUserAction } from "@/lib/actions/users";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";

type Props = {
  userId: string;
  userName: string;
  open: boolean;
  onClose: () => void;
  assignableRoles: Role[];
};

export function PromoteDialog({
  userId,
  userName,
  open,
  onClose,
  assignableRoles,
}: Props) {
  const router = useRouter();
  const formId = useId();
  const [role, setRole] = useState<Role>(
    assignableRoles[0] ?? "FIELD_INSPECTOR",
  );
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setConfirmOpen(true);
  }

  async function applyPromote() {
    setLoading(true);
    setError(undefined);
    const result = await promoteExternalUserAction(userId, { role });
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
      titleId="promote-title"
      title={
        <>
          <span className="block font-mono text-[10px] font-normal tracking-wider text-line">
            {"// PROMOTE"}
          </span>
          <span className="mt-1 block">ارتقای کاربر بیرونی</span>
        </>
      }
      description={userName}
      footer={
        <>
          <Button type="submit" form={formId} disabled={loading}>
            {loading ? "در حال ارتقا…" : "تأیید ارتقا"}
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
        {error ? <Alert tone="error">{error}</Alert> : null}
        <FormField id="promoteRole" label="نقش داخلی">
          <select
            id="promoteRole"
            className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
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
      message={`کاربر «${userName}» به نقش پرسنل «${ROLE_LABELS_FA[role]}» ارتقا یابد؟`}
      confirmLabel="تأیید ارتقا"
      tone="destructive"
      loading={loading}
      onConfirm={() => void applyPromote()}
    />
    </>
  );
}
