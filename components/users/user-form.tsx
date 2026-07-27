"use client";

import { useState, type FormEvent } from "react";
import type { AccountKind, Role } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { createUserAction, updateUserAction } from "@/lib/actions/users";
import { ROLE_LABELS_FA } from "@/lib/constants/roles";

const ACCOUNT_KIND_LABELS_FA: Record<AccountKind, string> = {
  ENGINEER: "مهندس",
  OWNER_BUILDER: "مالک / سازنده",
};

type CreateProps = {
  mode: "create";
  assignableRoles: Role[];
};

type EditProps = {
  mode: "edit";
  initial: {
    id: string;
    name: string | null;
    email: string | null;
    accountKind: AccountKind | null;
  };
};

type Props = CreateProps | EditProps;

export function UserForm(props: Props) {
  const isCreate = props.mode === "create";
  const assignableRoles = isCreate ? props.assignableRoles : [];
  const [name, setName] = useState(
    isCreate ? "" : (props.initial.name ?? ""),
  );
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState(
    isCreate ? "" : (props.initial.email ?? ""),
  );
  const [role, setRole] = useState<Role>(
    isCreate
      ? (assignableRoles.find((r) => r === "CRM_SUPPORT_AGENT") ??
          assignableRoles[0] ??
          "CRM_SUPPORT_AGENT")
      : "CRM_SUPPORT_AGENT",
  );
  const [accountKind, setAccountKind] = useState<string>(
    isCreate ? "" : (props.initial.accountKind ?? ""),
  );
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    setSuccess(undefined);

    if (isCreate) {
      const result = await createUserAction({
        mobile,
        name: name.trim() || null,
        email: email.trim() || undefined,
        role,
        accountKind: accountKind || undefined,
      });
      if (result && !result.ok) {
        setError(result.message);
        setLoading(false);
      }
      return;
    }

    const result = await updateUserAction(props.initial.id, {
      name: name.trim() || null,
      email: email.trim() || null,
      accountKind: accountKind || null,
    });
    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setSuccess("ذخیره شد.");
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="info">{success}</Alert> : null}

      <FormField id="name" label="نام">
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={200}
        />
      </FormField>

      {isCreate ? (
        <FormField
          id="mobile"
          label="موبایل"
          hint="فرمت ۰۹xxxxxxxxx"
        >
          <Input
            id="mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
            inputMode="tel"
            data-latin-nums="true"
            placeholder="09123456789"
          />
        </FormField>
      ) : null}

      <FormField id="email" label="ایمیل">
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={200}
          data-latin-nums="true"
        />
      </FormField>

      {isCreate ? (
        <FormField id="role" label="نقش">
          <select
            id="role"
            className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            required
          >
            {assignableRoles.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS_FA[r]}
              </option>
            ))}
          </select>
        </FormField>
      ) : null}

      <FormField id="accountKind" label="نوع حساب (اختیاری)">
        <select
          id="accountKind"
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={accountKind}
          onChange={(e) => setAccountKind(e.target.value)}
        >
          <option value="">—</option>
          {(Object.keys(ACCOUNT_KIND_LABELS_FA) as AccountKind[]).map((k) => (
            <option key={k} value={k}>
              {ACCOUNT_KIND_LABELS_FA[k]}
            </option>
          ))}
        </select>
      </FormField>

      <Button type="submit" disabled={loading}>
        {loading
          ? "در حال ذخیره…"
          : isCreate
            ? "ایجاد کاربر"
            : "ذخیره پروفایل"}
      </Button>
    </form>
  );
}
