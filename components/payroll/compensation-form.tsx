"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { CompensationComponentType } from "@prisma/client";

import { createCompensationAction } from "@/lib/actions/payroll";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { COMPENSATION_COMPONENT_TYPE_LABELS_FA } from "@/lib/constants/payroll";

type ComponentDraft = {
  type: CompensationComponentType;
  label: string;
  amount: string;
  isTaxable: boolean;
};

type Props = {
  employeeId: string;
};

const COMPONENT_TYPES = (
  Object.keys(COMPENSATION_COMPONENT_TYPE_LABELS_FA) as CompensationComponentType[]
).filter((t) => t !== "BASE_SALARY");

export function CompensationForm({ employeeId }: Props) {
  const router = useRouter();
  const [baseSalary, setBaseSalary] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [effectiveTo, setEffectiveTo] = useState("");
  const [notes, setNotes] = useState("");
  const [components, setComponents] = useState<ComponentDraft[]>([]);
  const [error, setError] = useState<string>();
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  function addComponent() {
    setComponents((prev) => [
      ...prev,
      { type: "ALLOWANCE", label: "", amount: "", isTaxable: true },
    ]);
  }

  function addDeduction(type: "TAX" | "INSURANCE" | "OTHER_DEDUCTION") {
    setComponents((prev) => [
      ...prev,
      {
        type,
        label: COMPENSATION_COMPONENT_TYPE_LABELS_FA[type],
        amount: "",
        isTaxable: false,
      },
    ]);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    setOk(false);
    const result = await createCompensationAction({
      employeeId,
      baseSalary: Number(baseSalary),
      effectiveFrom: new Date(effectiveFrom).toISOString(),
      effectiveTo: effectiveTo ? new Date(effectiveTo).toISOString() : null,
      notes: notes || null,
      components: components.map((c, i) => ({
        type: c.type,
        label: c.label,
        amount: Number(c.amount),
        isTaxable: c.isTaxable,
        sortOrder: i,
      })),
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setOk(true);
    setBaseSalary("");
    setComponents([]);
    setNotes("");
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 border border-ink/15 p-4"
    >
      <p className="text-sm font-bold text-ink">جبران خدمات جدید</p>
      {error ? <Alert tone="error">{error}</Alert> : null}
      {ok ? <Alert tone="success">ثبت شد.</Alert> : null}
      <div className="grid gap-3 md:grid-cols-2">
        <FormField id="baseSalary" label="حقوق پایه (ریال)">
          <Input
            id="baseSalary"
            type="number"
            min={0}
            value={baseSalary}
            onChange={(e) => setBaseSalary(e.target.value)}
            required
          />
        </FormField>
        <FormField id="effectiveFrom" label="از تاریخ">
          <Input
            id="effectiveFrom"
            type="date"
            value={effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
            required
          />
        </FormField>
        <FormField id="effectiveTo" label="تا تاریخ">
          <Input
            id="effectiveTo"
            type="date"
            value={effectiveTo}
            onChange={(e) => setEffectiveTo(e.target.value)}
          />
        </FormField>
      </div>
      <FormField id="compNotes" label="یادداشت">
        <textarea
          id="compNotes"
          className="min-h-16 w-full border border-ink/25 bg-paper px-3 py-2 text-sm"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </FormField>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">اجزای جبران (مزایا و کسورات دستی)</p>
          <div className="flex flex-wrap gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={addComponent}>
              افزودن جزء
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => addDeduction("TAX")}
            >
              + مالیات
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => addDeduction("INSURANCE")}
            >
              + بیمه
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => addDeduction("OTHER_DEDUCTION")}
            >
              + کسورات دیگر
            </Button>
          </div>
        </div>
        {components.map((c, idx) => (
          <div
            key={idx}
            className="grid gap-2 border border-ink/10 p-2 md:grid-cols-4"
          >
            <select
              className="border border-ink/25 bg-paper px-2 py-1 text-sm"
              value={c.type}
              onChange={(e) => {
                const type = e.target.value as CompensationComponentType;
                setComponents((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, type } : row)),
                );
              }}
            >
              {COMPONENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {COMPENSATION_COMPONENT_TYPE_LABELS_FA[t]}
                </option>
              ))}
            </select>
            <Input
              placeholder="عنوان"
              value={c.label}
              onChange={(e) =>
                setComponents((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, label: e.target.value } : row,
                  ),
                )
              }
              required
            />
            <Input
              type="number"
              min={0}
              placeholder="مبلغ"
              value={c.amount}
              onChange={(e) =>
                setComponents((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, amount: e.target.value } : row,
                  ),
                )
              }
              required
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={c.isTaxable}
                onChange={(e) =>
                  setComponents((prev) =>
                    prev.map((row, i) =>
                      i === idx
                        ? { ...row, isTaxable: e.target.checked }
                        : row,
                    ),
                  )
                }
              />
              مشمول مالیات
            </label>
          </div>
        ))}
      </div>
      <Button type="submit" loading={loading}>
        ثبت جبران خدمات
      </Button>
    </form>
  );
}
