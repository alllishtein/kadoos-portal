"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import {
  assignProjectMemberAction,
  unassignProjectMemberAction,
} from "@/lib/actions/organizations";
import { formatPersianDate } from "@/lib/utils/persian-date";

type Assignment = {
  id: string;
  userId: string;
  createdAt: Date | string;
  user: {
    id: string;
    name: string | null;
    mobile: string;
    employeeProfile: {
      employeeNumber: string;
      department: { nameFa: string } | null;
    } | null;
  };
};

type EmployeeOption = {
  userId: string;
  employeeNumber: string;
  department: { nameFa: string } | null;
  user: { name: string | null; mobile: string };
};

type Props = {
  projectId: string;
  projectIsActive: boolean;
  canManage: boolean;
  assignments: Assignment[];
  employees: EmployeeOption[];
};

export function ProjectAssignmentPanel({
  projectId,
  projectIsActive,
  canManage,
  assignments,
  employees,
}: Props) {
  const router = useRouter();
  const [userId, setUserId] = useState(employees[0]?.userId ?? "");
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState<string>();
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [pendingRemove, setPendingRemove] = useState<{
    assignmentId: string;
    message: string;
  } | null>(null);

  async function onAssign(event: FormEvent) {
    event.preventDefault();
    if (!userId) return;
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);
    const result = await assignProjectMemberAction(projectId, { userId });
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setSuccess("کارمند به پروژه تخصیص داده شد.");
    setLoading(false);
    router.refresh();
  }

  function requestRemove(assignment: Assignment) {
    const employeeName =
      assignment.user.name ??
      assignment.user.employeeProfile?.employeeNumber ??
      assignment.user.mobile;
    setPendingRemove({
      assignmentId: assignment.id,
      message: `تخصیص «${employeeName}» از پروژه حذف شود؟`,
    });
  }

  async function onRemoveConfirmed() {
    if (!pendingRemove) return;
    const targetId = pendingRemove.assignmentId;
    setRemovingId(targetId);
    setError(undefined);
    setSuccess(undefined);
    const result = await unassignProjectMemberAction(projectId, targetId);
    if (!result.ok) {
      setError(result.message);
      setRemovingId(undefined);
      return;
    }
    setSuccess("تخصیص حذف شد.");
    setRemovingId(undefined);
    setPendingRemove(null);
    router.refresh();
  }

  return (
    <section className="flex flex-col gap-4 border border-ink/20 p-4">
      <div>
        <p className="font-mono text-[10px] tracking-wider text-line">
          PROJECT ASSIGNMENTS
        </p>
        <h2 className="mt-1 text-sm font-semibold">کارکنان تخصیص‌یافته</h2>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="success">{success}</Alert> : null}

      {canManage && projectIsActive ? (
        employees.length > 0 ? (
          <form
            onSubmit={onAssign}
            className="grid items-end gap-3 md:grid-cols-[minmax(0,1fr)_auto]"
          >
            <FormField id="assignment-user" label="افزودن کارمند">
              <select
                id="assignment-user"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
                required
              >
                {employees.map((employee) => (
                  <option key={employee.userId} value={employee.userId}>
                    {employee.user.name ?? employee.user.mobile} —{" "}
                    {employee.employeeNumber}
                    {employee.department
                      ? ` — ${employee.department.nameFa}`
                      : ""}
                  </option>
                ))}
              </select>
            </FormField>
            <Button type="submit" disabled={loading || !userId}>
              {loading ? "در حال افزودن…" : "افزودن به پروژه"}
            </Button>
          </form>
        ) : (
          <Alert tone="info">کارمند فعالِ تخصیص‌نیافته‌ای باقی نمانده است.</Alert>
        )
      ) : !projectIsActive ? (
        <Alert tone="info">افزودن تخصیص به پروژه غیرفعال مجاز نیست.</Alert>
      ) : null}

      {assignments.length === 0 ? (
        <Alert tone="info">هنوز کارمندی به این پروژه تخصیص داده نشده است.</Alert>
      ) : (
        <div className="overflow-x-auto border border-ink/20">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-ink/20 bg-paper-dim/70">
                <th className="px-3 py-2 text-start font-normal">نام</th>
                <th className="px-3 py-2 text-start font-normal">
                  شماره پرسنلی
                </th>
                <th className="px-3 py-2 text-start font-normal">واحد</th>
                <th className="px-3 py-2 text-start font-normal">تاریخ تخصیص</th>
                {canManage ? (
                  <th className="px-3 py-2 text-start font-normal">عملیات</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr
                  key={assignment.id}
                  className="border-b border-ink/10 last:border-b-0"
                >
                  <td className="px-3 py-2">
                    {assignment.user.name ?? assignment.user.mobile}
                  </td>
                  <td
                    className="px-3 py-2 font-mono text-xs"
                    data-latin-nums="true"
                  >
                    {assignment.user.employeeProfile?.employeeNumber ?? "—"}
                  </td>
                  <td className="px-3 py-2 text-ink-soft">
                    {assignment.user.employeeProfile?.department?.nameFa ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    {formatPersianDate(assignment.createdAt)}
                  </td>
                  {canManage ? (
                    <td className="px-3 py-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        disabled={removingId === assignment.id}
                        onClick={() => requestRemove(assignment)}
                      >
                        {removingId === assignment.id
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
