"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Role } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  deactivateAppRoleAction,
  setAppRolePermissionsAction,
  updateAppRoleAction,
} from "@/lib/actions/rbac";
import {
  PERMISSION_CATALOG,
  PERMISSION_GROUP_LABELS_FA,
  type PermissionGroupId,
  type PermissionKey,
} from "@/lib/auth/permissions/catalog";
import { ROLE_LABELS_FA, appRoleCompatibilityOptions } from "@/lib/constants/roles";

const GROUPS = Object.keys(PERMISSION_GROUP_LABELS_FA) as PermissionGroupId[];
const COMPAT_OPTIONS: Role[] = appRoleCompatibilityOptions();

type Props = {
  role: {
    id: string;
    code: string;
    nameFa: string;
    description: string | null;
    isSystem: boolean;
    isActive: boolean;
    compatibilityRole: Role;
    permissions: Array<{ permissionKey: string }>;
  };
};

export function AppRoleDetailEditor({ role }: Props) {
  const router = useRouter();
  const [nameFa, setNameFa] = useState(role.nameFa);
  const [description, setDescription] = useState(role.description ?? "");
  const [compatibilityRole, setCompatibilityRole] = useState(
    role.compatibilityRole,
  );
  const [selected, setSelected] = useState<Set<PermissionKey>>(
    () =>
      new Set(
        role.permissions
          .map((p) => p.permissionKey)
          .filter((k): k is PermissionKey =>
            PERMISSION_CATALOG.some((c) => c.key === k),
          ),
      ),
  );
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  function toggle(key: PermissionKey) {
    if (role.isSystem) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function onSaveMeta(e: FormEvent) {
    e.preventDefault();
    if (role.isSystem) {
      setLoading(true);
      setError(undefined);
      const result = await updateAppRoleAction(role.id, {
        nameFa,
        description: description.trim() || null,
      });
      setLoading(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setSuccess("ذخیره شد.");
      router.refresh();
      return;
    }

    setLoading(true);
    setError(undefined);
    setSuccess(undefined);
    const meta = await updateAppRoleAction(role.id, {
      nameFa,
      description: description.trim() || null,
      compatibilityRole,
    });
    if (!meta.ok) {
      setError(meta.message);
      setLoading(false);
      return;
    }
    const perms = await setAppRolePermissionsAction(role.id, {
      permissionKeys: [...selected],
    });
    setLoading(false);
    if (!perms.ok) {
      setError(perms.message);
      return;
    }
    setSuccess("ذخیره شد.");
    router.refresh();
  }

  async function onDeactivate() {
    if (!window.confirm("این نقش سفارشی غیرفعال شود؟")) return;
    setLoading(true);
    const result = await deactivateAppRoleAction(role.id);
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/admin/users/roles");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="info">{success}</Alert> : null}
      {role.isSystem ? (
        <Alert tone="info">
          نقش سیستمی است — ماتریس دسترسی از کد seed می‌شود و قفل است. فقط
          نام/توضیح قابل ویرایش است. برای روشن یا خاموش کردن ماژول‌های مدیرعامل
          از «امکانات سایت» استفاده کنید.
        </Alert>
      ) : null}

      <form onSubmit={onSaveMeta} className="flex max-w-3xl flex-col gap-4">
        <FormField id="nameFa" label="نام نقش">
          <Input
            id="nameFa"
            value={nameFa}
            onChange={(e) => setNameFa(e.target.value)}
            required
          />
        </FormField>
        <FormField id="code" label="کد">
          <Input id="code" value={role.code} disabled className="font-mono" />
        </FormField>
        <FormField id="description" label="توضیح">
          <Input
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>
        <FormField id="compatibilityRole" label="نقش سازگاری">
          <select
            id="compatibilityRole"
            className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
            value={compatibilityRole}
            disabled={role.isSystem}
            onChange={(e) => setCompatibilityRole(e.target.value as Role)}
          >
            {COMPAT_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS_FA[r]}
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
                        disabled={role.isSystem}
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

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={loading || !role.isActive}>
            {loading ? "…" : "ذخیره"}
          </Button>
          {!role.isSystem && role.isActive ? (
            <Button
              type="button"
              variant="secondary"
              disabled={loading}
              onClick={() => void onDeactivate()}
            >
              غیرفعال‌سازی
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
