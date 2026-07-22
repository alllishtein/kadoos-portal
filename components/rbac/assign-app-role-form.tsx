"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { assignAppRoleToUserAction } from "@/lib/actions/rbac";

type RoleOption = {
  id: string;
  code: string;
  nameFa: string;
  isSystem: boolean;
};

type Props = {
  userId: string;
  currentAppRoleId: string | null;
  roles: RoleOption[];
};

export function AssignAppRoleForm({
  userId,
  currentAppRoleId,
  roles,
}: Props) {
  const router = useRouter();
  const [appRoleId, setAppRoleId] = useState(currentAppRoleId ?? "");
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!appRoleId) return;
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);
    const result = await assignAppRoleToUserAction(userId, { appRoleId });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setSuccess("نقش دسترسی اعمال شد.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="info">{success}</Alert> : null}
      <FormField
        id="appRoleId"
        label="نقش دسترسی (App Role)"
        hint="با انتساب، نقش سازگاری روی کاربر هم همگام می‌شود."
      >
        <select
          id="appRoleId"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={appRoleId}
          onChange={(e) => setAppRoleId(e.target.value)}
          required
        >
          <option value="" disabled>
            انتخاب نقش…
          </option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.nameFa}
              {role.isSystem ? " (سیستمی)" : ""} — {role.code}
            </option>
          ))}
        </select>
      </FormField>
      <Button type="submit" disabled={loading || !appRoleId}>
        {loading ? "…" : "اعمال نقش دسترسی"}
      </Button>
    </form>
  );
}
