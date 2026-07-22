"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { createAppRoleAction } from "@/lib/actions/rbac";
import {
  PERMISSION_CATALOG,
  PERMISSION_GROUP_LABELS_FA,
  type PermissionGroupId,
  type PermissionKey,
} from "@/lib/auth/permissions/catalog";
import { ROLE_LABELS_FA, STAFF_ROLES } from "@/lib/constants/roles";

const GROUPS = Object.keys(PERMISSION_GROUP_LABELS_FA) as PermissionGroupId[];

const COMPAT_OPTIONS: Role[] = [
  ...STAFF_ROLES,
  "COLLABORATING_ENGINEER",
  "EXTERNAL_USER",
];

export function AppRoleCreateForm() {
  const router = useRouter();
  const [nameFa, setNameFa] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [compatibilityRole, setCompatibilityRole] =
    useState<Role>("DEPARTMENT_LEADER");
  const [selected, setSelected] = useState<Set<PermissionKey>>(new Set());
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  function toggle(key: PermissionKey) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    const result = await createAppRoleAction({
      nameFa,
      code,
      description: description.trim() || undefined,
      compatibilityRole,
      permissionKeys: [...selected],
    });
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    const id = (result.data as { id: string }).id;
    router.push(`/admin/users/roles/${id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-3xl flex-col gap-4">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <FormField id="nameFa" label="نام نقش">
        <Input
          id="nameFa"
          value={nameFa}
          onChange={(e) => setNameFa(e.target.value)}
          required
          maxLength={120}
        />
      </FormField>

      <FormField
        id="code"
        label="کد لاتین"
        hint="مثلاً custom.limited_inspector — بدون پیشوند system."
      >
        <Input
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value.toLowerCase())}
          required
          className="font-mono"
          data-latin-nums="true"
          pattern="[a-z][a-z0-9_.\-]{1,62}"
        />
      </FormField>

      <FormField id="description" label="توضیح">
        <Input
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
        />
      </FormField>

      <FormField
        id="compatibilityRole"
        label="نقش سازگاری (bridge)"
        hint="تا وقتی همه سرویس‌ها به hasPermission مهاجرت کنند، ACL قدیمی از این نقش استفاده می‌کند."
      >
        <select
          id="compatibilityRole"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={compatibilityRole}
          onChange={(e) => setCompatibilityRole(e.target.value as Role)}
        >
          {COMPAT_OPTIONS.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS_FA[role]}
            </option>
          ))}
        </select>
      </FormField>

      <div className="flex flex-col gap-4 border border-ink/20 p-4">
        <p className="text-sm font-semibold">دسترسی‌ها</p>
        {GROUPS.map((group) => {
          const items = PERMISSION_CATALOG.filter((p) => p.group === group);
          return (
            <div key={group}>
              <p className="mb-2 text-xs font-medium text-ink-soft">
                {PERMISSION_GROUP_LABELS_FA[group]}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(item.key)}
                      onChange={() => toggle(item.key)}
                      className="mt-1"
                    />
                    <span>
                      {item.labelFa}
                      <span
                        className="ms-1 font-mono text-[10px] text-ink-soft"
                        data-latin-nums="true"
                      >
                        {item.key}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? "در حال ایجاد…" : "ایجاد نقش"}
      </Button>
    </form>
  );
}
