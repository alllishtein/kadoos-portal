/**
 * Dynamic form builder helpers (Sprint 14).
 * Admin-created CUSTOM forms with typed field definitions.
 */

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  websiteFormFieldSchema,
  websiteFormUpsertSchema,
} from "@/lib/validations/website";

import { WebsiteServiceError } from "../errors";
import {
  assertWebsiteCapability,
  assertWebsiteCmsAccess,
} from "../permissions";
import { findActiveFormBySlug, notDeleted } from "../repository";
import { upsertWebsiteForm } from "../settings/mutations";

export type FormFieldDef = {
  name: string;
  label: string;
  type:
    | "text"
    | "email"
    | "tel"
    | "textarea"
    | "select"
    | "checkbox"
    | "number"
    | "url";
  required: boolean;
  placeholder?: string;
  options?: string[];
  helpText?: string;
};

export function parseFormFields(raw: unknown): FormFieldDef[] {
  if (!Array.isArray(raw)) return [];
  const fields: FormFieldDef[] = [];
  for (const item of raw) {
    const parsed = websiteFormFieldSchema.safeParse(item);
    if (parsed.success) {
      fields.push(parsed.data);
    }
  }
  return fields;
}

export async function getPublicFormBySlug(slug: string) {
  const form = await findActiveFormBySlug(prisma, slug);
  if (!form || !form.isActive) return null;
  return {
    id: form.id,
    slug: form.slug,
    title: form.title,
    description: form.description,
    kind: form.kind,
    thankYouPath: form.thankYouPath,
    fields: parseFormFields(form.fields),
  };
}

/** Create/update a CUSTOM form with validated field definitions. */
export async function buildWebsiteForm(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "MANAGE_FORMS");

  const parsed = websiteFormUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  const fields = parseFormFields(data.fields);
  if (data.kind === "CUSTOM" && fields.length === 0) {
    throw new WebsiteServiceError(
      "CUSTOM forms require at least one field",
      "VALIDATION",
    );
  }

  return upsertWebsiteForm(actor, {
    ...data,
    fields: fields.length > 0 ? fields : data.fields,
  });
}

export async function listWebsiteFormDefinitions(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  const forms = await prisma.websiteForm.findMany({
    where: notDeleted,
    orderBy: { updatedAt: "desc" },
  });
  return forms.map((form) => ({
    ...form,
    fields: parseFormFields(form.fields),
  }));
}

export function validateSubmissionAgainstFields(
  fields: FormFieldDef[],
  payload: Record<string, unknown>,
): string | null {
  for (const field of fields) {
    const value = payload[field.name];
    if (field.required) {
      if (value == null || value === "" || value === false) {
        return `Field ${field.name} is required`;
      }
    }
    if (value == null || value === "") continue;
    if (field.type === "email" && typeof value === "string") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return `Invalid email for ${field.name}`;
      }
    }
    if (field.type === "select" && field.options?.length) {
      if (typeof value === "string" && !field.options.includes(value)) {
        return `Invalid option for ${field.name}`;
      }
    }
  }
  return null;
}
