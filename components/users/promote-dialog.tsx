"use client";

import { useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
  const [role, setRole] = useState<Role>(
    assignableRoles[0] ?? "FIELD_INSPECTOR",
  );
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (
      !window.confirm(
        `کاربر «${userName}» به نقش پرسنل «${ROLE_LABELS_FA[role]}» ارتقا یابد؟`,
      )
    ) {
      return;
    }

    setLoading(true);
    setError(undefined);
    const result = await promoteExternalUserAction(userId, { role });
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
      aria-labelledby="promote-title"
    >
      <div className="w-full max-w-md border border-ink/30 bg-paper p-4 shadow-sm">
        <p className="font-mono text-[10px] tracking-wider text-line">
          {"// PROMOTE"}
        </p>
        <h3 id="promote-title" className="mt-1 text-base font-semibold">
          ارتقای کاربر بیرونی
        </h3>
        <p className="mt-1 text-sm text-ink-soft">{userName}</p>

        <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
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
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={loading}>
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
          </div>
        </form>
      </div>
    </div>
  );
}
