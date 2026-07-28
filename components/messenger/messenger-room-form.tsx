"use client";

import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { createMessengerRoomAction } from "@/lib/actions/messenger";

type DepartmentOption = { id: string; nameFa: string };

type Props = {
  requiresDepartment: boolean;
  departments: DepartmentOption[];
};

export function MessengerRoomForm({
  requiresDepartment,
  departments,
}: Props) {
  const [nameFa, setNameFa] = useState("");
  const [kind, setKind] = useState<"GROUP" | "CHANNEL">("GROUP");
  const [postPolicy, setPostPolicy] = useState<"ALL_MEMBERS" | "ADMINS_ONLY">(
    "ALL_MEMBERS",
  );
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(undefined);

    const result = await createMessengerRoomAction({
      nameFa,
      kind,
      postPolicy,
      ...(requiresDepartment || departmentId
        ? { departmentId: departmentId || undefined }
        : {}),
    });

    if (result && !result.ok) {
      setError(result.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <FormField id="room-name" label="نام اتاق">
        <Input
          id="room-name"
          value={nameFa}
          onChange={(event) => setNameFa(event.target.value)}
          required
          maxLength={120}
        />
      </FormField>

      <FormField id="room-kind" label="نوع">
        <select
          id="room-kind"
          value={kind}
          onChange={(event) => {
            const next = event.target.value as "GROUP" | "CHANNEL";
            setKind(next);
            if (next === "CHANNEL") {
              setPostPolicy("ADMINS_ONLY");
            }
          }}
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
        >
          <option value="GROUP">گروه (گفتگوی دوطرفه)</option>
          <option value="CHANNEL">کانال (فقط مدیران)</option>
        </select>
      </FormField>

      <FormField id="room-policy" label="سیاست ارسال">
        <select
          id="room-policy"
          value={postPolicy}
          onChange={(event) =>
            setPostPolicy(event.target.value as "ALL_MEMBERS" | "ADMINS_ONLY")
          }
          className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
        >
          <option value="ALL_MEMBERS">همه اعضا می‌توانند پیام بفرستند</option>
          <option value="ADMINS_ONLY">فقط مدیران اتاق</option>
        </select>
      </FormField>

      {requiresDepartment || departments.length > 0 ? (
        <FormField
          id="room-department"
          label={requiresDepartment ? "دپارتمان (الزامی)" : "دپارتمان (اختیاری)"}
        >
          <select
            id="room-department"
            value={departmentId}
            onChange={(event) => setDepartmentId(event.target.value)}
            required={requiresDepartment}
            className="w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          >
            {!requiresDepartment ? <option value="">بدون دپارتمان</option> : null}
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.nameFa}
              </option>
            ))}
          </select>
        </FormField>
      ) : null}

      <Button type="submit" disabled={loading}>
        {loading ? "در حال ایجاد…" : "ایجاد اتاق"}
      </Button>
    </form>
  );
}
