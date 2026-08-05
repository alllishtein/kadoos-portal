"use client";

import { useState } from "react";
import type { AccountKind, Role } from "@prisma/client";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { PromoteDialog } from "@/components/users/promote-dialog";
import { RoleBadge } from "@/components/users/role-badge";
import { RoleChangeDialog } from "@/components/users/role-change-dialog";
import { StatusBadge } from "@/components/users/status-badge";
import {
  activateUserAction,
  deactivateUserAction,
} from "@/lib/actions/users";
import { formatPersianDate } from "@/lib/utils/persian-date";

const ACCOUNT_KIND_LABELS_FA: Record<AccountKind, string> = {
  ENGINEER: "مهندس",
  OWNER_BUILDER: "مالک / سازنده",
};

type Props = {
  user: {
    id: string;
    name: string | null;
    mobile: string;
    email: string | null;
    role: Role;
    accountKind: AccountKind | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    _count: {
      departmentOps: number;
      projectAssigns: number;
    };
  };
  actorId: string;
  assignableRoles: Role[];
};

export function UserHeader({ user, actorId, assignableRoles }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [promoteOpen, setPromoteOpen] = useState(false);
  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);

  const isSelf = actorId === user.id;
  const displayName = user.name?.trim() || user.mobile;
  const membershipHint =
    user._count.departmentOps > 0 || user._count.projectAssigns > 0;
  const membershipNote = membershipHint
    ? ` این کاربر ${user._count.departmentOps} عضویت دپارتمان و ${user._count.projectAssigns} تخصیص پروژه دارد؛ عضویت‌ها حذف نمی‌شوند.`
    : "";
  const deactivateMessage = `کاربر «${displayName}» غیرفعال شود؟ دسترسی بلافاصله قطع می‌شود.${membershipNote}`;

  async function onDeactivate() {
    if (isSelf) {
      setError("غیرفعال‌سازی حساب خودتان مجاز نیست.");
      return;
    }
    setLoading(true);
    setError(undefined);
    const result = await deactivateUserAction(user.id);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setDeactivateConfirmOpen(false);
    router.refresh();
    setLoading(false);
  }

  async function onActivate() {
    setLoading(true);
    setError(undefined);
    const result = await activateUserAction(user.id);
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="flex flex-col gap-3 border border-ink/20 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-wider text-line">USER</p>
          <h2 className="mt-1 text-lg font-bold">{displayName}</h2>
          <p className="font-mono text-xs text-ink-soft" data-latin-nums="true">
            {user.mobile}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <RoleBadge role={user.role} />
          <StatusBadge isActive={user.isActive} />
        </div>
      </div>

      <dl className="grid gap-2 text-sm md:grid-cols-3">
        <div>
          <dt className="text-ink-soft">ایمیل</dt>
          <dd data-latin-nums="true">{user.email ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-ink-soft">نوع حساب</dt>
          <dd>
            {user.accountKind
              ? ACCOUNT_KIND_LABELS_FA[user.accountKind]
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-ink-soft">ایجاد</dt>
          <dd data-latin-nums="true">{formatPersianDate(user.createdAt)}</dd>
        </div>
      </dl>

      {isSelf ? (
        <Alert tone="info" title="حساب جاری">
          شما در حال مشاهدهٔ حساب خودتان هستید. غیرفعال‌سازی و تنزل نقش مدیر
          ارشد برای خودتان مجاز نیست.
        </Alert>
      ) : null}

      {user.role === "SUPER_ADMIN" && !isSelf ? (
        <Alert tone="info" title="مدیر ارشد">
          غیرفعال‌سازی یا تنزل آخرین مدیر ارشد فعال مسدود است.
        </Alert>
      ) : null}

      {membershipHint && user.isActive ? (
        <Alert tone="info" title="عضویت‌ها">
          قبل از غیرفعال‌سازی در صورت نیاز عضویت دپارتمان/پروژه را از بخش
          سازمان‌ها بررسی کنید. این عمل عضویت‌ها را حذف نمی‌کند.
        </Alert>
      ) : null}

      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="flex flex-wrap gap-2">
        {user.isActive ? (
          <Button
            type="button"
            variant="danger"
            disabled={loading || isSelf}
            onClick={() => setDeactivateConfirmOpen(true)}
          >
            {loading ? "…" : "غیرفعال‌سازی"}
          </Button>
        ) : (
          <Button
            type="button"
            disabled={loading}
            onClick={() => void onActivate()}
          >
            {loading ? "…" : "فعال‌سازی"}
          </Button>
        )}

        {user.role === "EXTERNAL_USER" ||
        user.role === "COLLABORATING_ENGINEER" ? (
          <Button
            type="button"
            variant="secondary"
            disabled={!user.isActive}
            onClick={() => setPromoteOpen(true)}
          >
            ارتقا به کاربر داخلی
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            disabled={!user.isActive}
            onClick={() => setRoleOpen(true)}
          >
            تغییر نقش
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={deactivateConfirmOpen}
        onClose={() => {
          if (!loading) setDeactivateConfirmOpen(false);
        }}
        message={deactivateMessage}
        confirmLabel="غیرفعال‌سازی"
        tone="destructive"
        loading={loading}
        onConfirm={() => void onDeactivate()}
      />
      <RoleChangeDialog
        userId={user.id}
        currentRole={user.role}
        userName={displayName}
        isSelf={isSelf}
        departmentOpsCount={user._count.departmentOps}
        projectAssignsCount={user._count.projectAssigns}
        open={roleOpen}
        onClose={() => setRoleOpen(false)}
        assignableRoles={assignableRoles}
      />
      <PromoteDialog
        userId={user.id}
        userName={displayName}
        open={promoteOpen}
        onClose={() => setPromoteOpen(false)}
        assignableRoles={assignableRoles}
      />
    </div>
  );
}
