"use client";

import type { Role } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import {
  assignDepartmentOperatorAction,
  removeDepartmentOperatorAction,
} from "@/lib/actions/organizations";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";
import { formatPersianDate } from "@/lib/utils/persian-date";

type Operator = {
  userId: string;
  createdAt: Date | string;
  user: {
    id: string;
    name: string | null;
    mobile: string;
    role: Role;
    isActive: boolean;
  };
};

type UserOption = {
  id: string;
  name: string | null;
  mobile: string;
  role: Role;
};

type Props = {
  departmentId: string;
  departmentIsActive: boolean;
  canManage: boolean;
  operators: Operator[];
  users: UserOption[];
};

export function DepartmentOperatorPanel({
  departmentId,
  departmentIsActive,
  canManage,
  operators,
  users,
}: Props) {
  const router = useRouter();
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState<string>();
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [pendingRemove, setPendingRemove] = useState<{
    userId: string;
    message: string;
  } | null>(null);

  async function onAssign(event: FormEvent) {
    event.preventDefault();
    if (!userId) return;
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);
    const result = await assignDepartmentOperatorAction(departmentId, {
      userId,
    });
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setSuccess("اپراتور به دپارتمان افزوده شد.");
    setUserId("");
    setLoading(false);
    router.refresh();
  }

  function requestRemove(operator: Operator) {
    const name = operator.user.name ?? operator.user.mobile;
    setPendingRemove({
      userId: operator.userId,
      message: `اپراتور «${name}» از دپارتمان حذف شود؟`,
    });
  }

  async function onRemoveConfirmed() {
    if (!pendingRemove) return;
    const targetId = pendingRemove.userId;
    setRemovingId(targetId);
    setError(undefined);
    setSuccess(undefined);
    const result = await removeDepartmentOperatorAction(
      departmentId,
      targetId,
    );
    if (!result.ok) {
      setError(result.message);
      setRemovingId(undefined);
      return;
    }
    setSuccess("اپراتور حذف شد.");
    setRemovingId(undefined);
    setPendingRemove(null);
    router.refresh();
  }

  return (
    <section className="flex flex-col gap-4 border border-ink/20 p-4">
      <div>
        <p className="font-mono text-[10px] tracking-wider text-line">
          DEPARTMENT OPERATORS
        </p>
        <h2 className="mt-1 text-sm font-semibold">اپراتورهای مسیریابی تیکت</h2>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="success">{success}</Alert> : null}

      {canManage && departmentIsActive ? (
        users.length > 0 ? (
          <form
            onSubmit={onAssign}
            className="grid items-end gap-3 md:grid-cols-[minmax(0,1fr)_auto]"
          >
            <FormField id="operator-user" label="افزودن اپراتور">
              <select
                id="operator-user"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
                required
              >
                <option value="" disabled>
                  انتخاب کاربر
                </option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name ?? user.mobile} — {ROLE_LABELS_FA[user.role]}
                  </option>
                ))}
              </select>
            </FormField>
            <Button type="submit" disabled={loading || !userId}>
              {loading ? "در حال افزودن…" : "افزودن اپراتور"}
            </Button>
          </form>
        ) : (
          <Alert tone="info">کاربر فعالِ تخصیص‌نیافته‌ای باقی نمانده است.</Alert>
        )
      ) : !departmentIsActive ? (
        <Alert tone="info">مدیریت اپراتورهای دپارتمان غیرفعال مجاز نیست.</Alert>
      ) : null}

      {operators.length === 0 ? (
        <Alert tone="error">
          این دپارتمان اپراتور ندارد و تخصیص خودکار تیکت انجام نمی‌شود.
        </Alert>
      ) : (
        <div className="overflow-x-auto border border-ink/20">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-ink/20 bg-paper-dim/70">
                <th className="px-3 py-2 text-start font-normal">نام</th>
                <th className="px-3 py-2 text-start font-normal">نقش</th>
                <th className="px-3 py-2 text-start font-normal">
                  تاریخ تخصیص
                </th>
                {canManage ? (
                  <th className="px-3 py-2 text-start font-normal">عملیات</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {operators.map((operator) => (
                <tr
                  key={operator.userId}
                  className="border-b border-ink/10 last:border-b-0"
                >
                  <td className="px-3 py-2">
                    {operator.user.name ?? operator.user.mobile}
                  </td>
                  <td className="px-3 py-2 text-ink-soft">
                    {ROLE_LABELS_FA[operator.user.role]}
                  </td>
                  <td className="px-3 py-2">
                    {formatPersianDate(operator.createdAt)}
                  </td>
                  {canManage ? (
                    <td className="px-3 py-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        disabled={
                          removingId === operator.userId ||
                          !departmentIsActive
                        }
                        onClick={() => requestRemove(operator)}
                      >
                        {removingId === operator.userId
                          ? "در حال حذف…"
                          : "حذف"}
                      </Button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={pendingRemove != null}
        onClose={() => {
          if (!removingId) setPendingRemove(null);
        }}
        message={pendingRemove?.message ?? ""}
        confirmLabel="حذف"
        tone="destructive"
        loading={Boolean(removingId)}
        onConfirm={() => void onRemoveConfirmed()}
      />
    </section>
  );
}
