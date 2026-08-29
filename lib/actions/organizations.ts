"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import { assignProjectMember } from "@/lib/services/crm-admin/assignments/assign";
import { unassignProjectMember } from "@/lib/services/crm-admin/assignments/unassign";
import { createCompany } from "@/lib/services/crm-admin/companies/create";
import { deactivateCompany } from "@/lib/services/crm-admin/companies/deactivate";
import { deleteCompany } from "@/lib/services/crm-admin/companies/delete";
import { reactivateCompany } from "@/lib/services/crm-admin/companies/reactivate";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import { updateCompany } from "@/lib/services/crm-admin/companies/update";
import { createDepartment } from "@/lib/services/crm-admin/departments/create";
import { deactivateDepartment } from "@/lib/services/crm-admin/departments/deactivate";
import { deleteDepartment } from "@/lib/services/crm-admin/departments/delete";
import { updateDepartment } from "@/lib/services/crm-admin/departments/update";
import { CrmAdminServiceError } from "@/lib/services/crm-admin/errors";
import { assignDepartmentOperator } from "@/lib/services/crm-admin/operators/assign";
import { removeDepartmentOperator } from "@/lib/services/crm-admin/operators/unassign";
import { createProject } from "@/lib/services/crm-admin/projects/create";
import { deactivateProject } from "@/lib/services/crm-admin/projects/deactivate";
import { deleteProject } from "@/lib/services/crm-admin/projects/delete";
import {
  removeProjectFile,
  uploadProjectFile,
} from "@/lib/services/crm-admin/projects/files";
import { updateProject } from "@/lib/services/crm-admin/projects/update";

export type OrganizationsActionResult =
  | { ok: true; data?: unknown }
  | { ok: false; code: string; message: string };

const FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  CONFLICT: "تعارض داده — امکان انجام عملیات نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور.",
};

function conflictFa(message: string): string {
  if (message.includes("active projects")) {
    return "امکان غیرفعال‌سازی شرکت نیست — پروژه فعال وجود دارد.";
  }
  if (message.includes("already inactive")) {
    return "این مورد از قبل غیرفعال است.";
  }
  if (message.includes("already active")) {
    return "این مورد از قبل فعال است.";
  }
  if (message.includes("active assignments")) {
    return "امکان غیرفعال‌سازی پروژه نیست — تخصیص فعال وجود دارد.";
  }
  if (message.includes("active site visits")) {
    return "امکان غیرفعال‌سازی پروژه نیست — بازدید فعال/باز وجود دارد.";
  }
  if (message.includes("inactive company")) {
    return "نمی‌توان پروژه را به شرکت غیرفعال متصل کرد.";
  }
  if (message.includes("code already exists")) {
    return "کد رهگیری تکراری است.";
  }
  if (message.includes("Employee already assigned to project")) {
    return "این کارمند از قبل به پروژه تخصیص داده شده است.";
  }
  if (message.includes("inactive project")) {
    return "نمی‌توان به پروژه غیرفعال کارمند تخصیص داد.";
  }
  if (message.includes("Employee is inactive")) {
    return "کارمند غیرفعال است و قابل تخصیص نیست.";
  }
  if (message.includes("in-progress site visit")) {
    return "تا پایان بازدید در حال انجام، حذف تخصیص ممکن نیست.";
  }
  if (message.includes("already assigned as department operator")) {
    return "این کاربر از قبل اپراتور این دپارتمان است.";
  }
  if (
    message.includes("inactive department") ||
    message.includes("Cannot manage inactive")
  ) {
    return "مدیریت اپراتورهای دپارتمان غیرفعال مجاز نیست.";
  }
  if (message.includes("User is inactive")) {
    return "کاربر غیرفعال است و قابل تخصیص نیست.";
  }
  if (
    message.includes("last department operator") ||
    message.includes("last active department operator")
  ) {
    return "حذف آخرین اپراتور دپارتمان مجاز نیست.";
  }
  if (message.includes("Department slug already exists")) {
    return "شناسه دپارتمان تکراری است.";
  }
  if (message.includes("open tickets")) {
    return "امکان غیرفعال‌سازی دپارتمان نیست — تیکت باز وجود دارد.";
  }
  if (message.includes("Cannot delete company with projects")) {
    return "حذف شرکت ممکن نیست — پروژه وابسته وجود دارد.";
  }
  if (message.includes("Cannot delete company with tickets")) {
    return "حذف شرکت ممکن نیست — تیکت وابسته وجود دارد.";
  }
  if (message.includes("Cannot delete company with transactions")) {
    return "حذف شرکت ممکن نیست — تراکنش مالی وابسته وجود دارد.";
  }
  if (message.includes("Cannot delete company with field missions")) {
    return "حذف شرکت ممکن نیست — مأموریت وابسته وجود دارد.";
  }
  if (message.includes("Cannot delete project with site visits")) {
    return "حذف پروژه ممکن نیست — بازدید کارگاهی وابسته وجود دارد.";
  }
  if (message.includes("Cannot delete project with transactions")) {
    return "حذف پروژه ممکن نیست — تراکنش مالی وابسته وجود دارد.";
  }
  if (message.includes("Cannot delete department with tickets")) {
    return "حذف دپارتمان ممکن نیست — تیکت وابسته وجود دارد.";
  }
  if (message.includes("Cannot delete department with chat room")) {
    return "حذف دپارتمان ممکن نیست — اتاق گفتگو وابسته وجود دارد.";
  }
  if (message.includes("Manager must be a staff")) {
    return "مدیر دپارتمان باید کاربر داخلی (پرسنل) باشد.";
  }
  if (message.includes("Manager user is inactive")) {
    return "کاربر انتخاب‌شده برای مدیر غیرفعال است.";
  }
  if (message.includes("Manager user not found")) {
    return "کاربر مدیر یافت نشد.";
  }
  if (message.includes("Operator update conflict")) {
    return "تغییر هم‌زمان اپراتورها رخ داد؛ دوباره تلاش کنید.";
  }
  return FA.CONFLICT;
}

function mapError(error: unknown): OrganizationsActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: FA.UNAUTHORIZED };
  }
  if (error instanceof CrmAdminServiceError) {
    return {
      ok: false,
      code: error.code,
      message:
        error.code === "CONFLICT"
          ? conflictFa(error.message)
          : (FA[error.code] ?? FA.INTERNAL),
    };
  }
  console.error("[organizations.action]", error);
  return { ok: false, code: "INTERNAL", message: FA.INTERNAL };
}

async function actor() {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function revalidateOrganizations(opts?: {
  companyId?: string;
  projectId?: string;
  departmentId?: string;
}) {
  revalidatePath("/admin/organizations");
  revalidatePath("/admin/organizations/companies");
  revalidatePath("/admin/organizations/projects");
  revalidatePath("/admin/organizations/departments");
  revalidateDashboardCache();
  if (opts?.companyId) {
    revalidatePath(`/admin/organizations/companies/${opts.companyId}`);
  }
  if (opts?.projectId) {
    revalidatePath(`/admin/organizations/projects/${opts.projectId}`);
  }
  if (opts?.departmentId) {
    revalidatePath(`/admin/organizations/departments/${opts.departmentId}`);
  }
}

export async function createCompanyAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createCompany(a, raw);
    id = row.id;
    revalidateOrganizations({ companyId: id });
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/organizations/companies/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateCompanyAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateCompany(a, id, raw);
    revalidateOrganizations({ companyId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deactivateCompanyAction(id: string) {
  try {
    const a = await actor();
    const data = await deactivateCompany(a, id);
    revalidateOrganizations({ companyId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteCompanyAction(id: string) {
  try {
    const a = await actor();
    await deleteCompany(a, id);
    revalidateOrganizations();
  } catch (error) {
    return mapError(error);
  }
  redirect("/admin/organizations/companies");
}

export async function reactivateCompanyAction(id: string) {
  try {
    const a = await actor();
    const data = await reactivateCompany(a, id);
    revalidateOrganizations({ companyId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createProjectAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createProject(a, raw);
    id = row.id;
    revalidateOrganizations({ projectId: id });
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/organizations/projects/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

/** Create without redirect — for create-form media upload then navigate. */
export async function createProjectReturningIdAction(
  raw: unknown,
): Promise<
  | { ok: true; data: { id: string } }
  | { ok: false; code: string; message: string }
> {
  try {
    const a = await actor();
    const row = await createProject(a, raw);
    revalidateOrganizations({ projectId: row.id });
    return { ok: true as const, data: { id: row.id } };
  } catch (error) {
    return mapError(error) as {
      ok: false;
      code: string;
      message: string;
    };
  }
}

export async function uploadProjectFileAction(
  projectId: string,
  formData: FormData,
) {
  try {
    const a = await actor();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false as const, code: "VALIDATION", message: FA.VALIDATION };
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const data = await uploadProjectFile(a, projectId, {
      fileName: file.name,
      mimeType: file.type || null,
      buffer,
    });
    revalidateOrganizations({ projectId });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteProjectFileAction(
  projectId: string,
  fileId: string,
) {
  try {
    const a = await actor();
    const data = await removeProjectFile(a, projectId, fileId);
    revalidateOrganizations({ projectId });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateProjectAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateProject(a, id, raw);
    revalidateOrganizations({ projectId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deactivateProjectAction(id: string) {
  try {
    const a = await actor();
    const data = await deactivateProject(a, id);
    revalidateOrganizations({ projectId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteProjectAction(id: string) {
  try {
    const a = await actor();
    await deleteProject(a, id);
    revalidateOrganizations();
  } catch (error) {
    return mapError(error);
  }
  redirect("/admin/organizations/projects");
}

export async function assignProjectMemberAction(
  projectId: string,
  raw: unknown,
) {
  try {
    const a = await actor();
    const data = await assignProjectMember(a, projectId, raw);
    revalidateOrganizations({ projectId });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function unassignProjectMemberAction(
  projectId: string,
  assignmentId: string,
) {
  try {
    const a = await actor();
    const data = await unassignProjectMember(a, projectId, assignmentId);
    revalidateOrganizations({ projectId });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function createDepartmentAction(raw: unknown) {
  let id: string | undefined;
  try {
    const a = await actor();
    const row = await createDepartment(a, raw);
    id = row.id;
    revalidateOrganizations({ departmentId: id });
  } catch (error) {
    return mapError(error);
  }
  if (id) redirect(`/admin/organizations/departments/${id}`);
  return { ok: false as const, code: "INTERNAL", message: FA.INTERNAL };
}

export async function updateDepartmentAction(id: string, raw: unknown) {
  try {
    const a = await actor();
    const data = await updateDepartment(a, id, raw);
    revalidateOrganizations({ departmentId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deactivateDepartmentAction(id: string) {
  try {
    const a = await actor();
    const data = await deactivateDepartment(a, id);
    revalidateOrganizations({ departmentId: id });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function deleteDepartmentAction(id: string) {
  try {
    const a = await actor();
    await deleteDepartment(a, id);
    revalidateOrganizations();
  } catch (error) {
    return mapError(error);
  }
  redirect("/admin/organizations/departments");
}

export async function assignDepartmentOperatorAction(
  departmentId: string,
  raw: unknown,
) {
  try {
    const a = await actor();
    const data = await assignDepartmentOperator(a, departmentId, raw);
    revalidateOrganizations({ departmentId });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}

export async function removeDepartmentOperatorAction(
  departmentId: string,
  userId: string,
) {
  try {
    const a = await actor();
    const data = await removeDepartmentOperator(a, departmentId, userId);
    revalidateOrganizations({ departmentId });
    return { ok: true as const, data };
  } catch (error) {
    return mapError(error);
  }
}
