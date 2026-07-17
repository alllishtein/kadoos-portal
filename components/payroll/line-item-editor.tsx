"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  addPayrollLineItemAction,
  deletePayrollLineItemAction,
  updatePayrollLineItemAction,
} from "@/lib/actions/payroll";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  PAYROLL_LINE_ITEM_KIND_LABELS_FA,
  PAYROLL_LINE_ITEM_SOURCE_LABELS_FA,
} from "@/lib/constants/payroll";

type ItemRow = {
  id: string;
  kind: keyof typeof PAYROLL_LINE_ITEM_KIND_LABELS_FA;
  source: keyof typeof PAYROLL_LINE_ITEM_SOURCE_LABELS_FA;
  label: string;
  amount: unknown;
  isTaxable: boolean;
};

type Props = {
  runId: string;
  lineId: string;
  items: ItemRow[];
  canAdjust: boolean;
};

function money(v: unknown) {
  return Number(v).toLocaleString("fa-IR");
}

function isEditable(item: ItemRow) {
  return item.source === "MANUAL" || item.kind === "ADJUSTMENT";
}

export function LineItemEditor({ runId, lineId, items, canAdjust }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [kind, setKind] = useState<"ADJUSTMENT" | "DEDUCTION" | "EARNING">(
    "ADJUSTMENT",
  );
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    if (!canAdjust) return;
    setLoading(true);
    setError(undefined);
    const result = await addPayrollLineItemAction(runId, lineId, {
      kind,
      source: "MANUAL",
      label,
      amount: Number(amount),
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setLabel("");
    setAmount("");
    router.refresh();
  }

  async function onUpdateAmount(itemId: string, nextAmount: string) {
    if (!canAdjust) return;
    const result = await updatePayrollLineItemAction(runId, lineId, itemId, {
      amount: Number(nextAmount),
    });
    if (!result.ok) setError(result.message);
    else router.refresh();
  }

  async function onDelete(itemId: string) {
    if (!canAdjust) return;
    if (!window.confirm("حذف این جزء؟")) return;
    const result = await deletePayrollLineItemAction(runId, lineId, itemId);
    if (!result.ok) setError(result.message);
    else router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="overflow-x-auto border border-ink/10">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-paper-dim">
            <tr>
              <th className="px-2 py-1.5 text-start font-medium">نوع</th>
              <th className="px-2 py-1.5 text-start font-medium">منبع</th>
              <th className="px-2 py-1.5 text-start font-medium">عنوان</th>
              <th className="px-2 py-1.5 text-start font-medium">مبلغ</th>
              {canAdjust ? (
                <th className="px-2 py-1.5 text-start font-medium">عملیات</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-ink/10">
                <td className="px-2 py-1.5">
                  {PAYROLL_LINE_ITEM_KIND_LABELS_FA[item.kind]}
                </td>
                <td className="px-2 py-1.5">
                  {PAYROLL_LINE_ITEM_SOURCE_LABELS_FA[item.source]}
                </td>
                <td className="px-2 py-1.5">{item.label}</td>
                <td className="px-2 py-1.5 font-mono" data-latin-nums="true">
                  {canAdjust && isEditable(item) ? (
                    <Input
                      type="number"
                      className="w-28"
                      defaultValue={String(Number(item.amount))}
                      onBlur={(e) => {
                        if (e.target.value !== String(Number(item.amount))) {
                          void onUpdateAmount(item.id, e.target.value);
                        }
                      }}
                    />
                  ) : (
                    money(item.amount)
                  )}
                </td>
                {canAdjust ? (
                  <td className="px-2 py-1.5">
                    {isEditable(item) ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => void onDelete(item.id)}
                      >
                        حذف
                      </Button>
                    ) : (
                      <span className="text-xs text-ink-soft">ثابت</span>
                    )}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canAdjust ? (
        <form
          onSubmit={onAdd}
          className="grid gap-2 border border-dashed border-ink/20 p-3 md:grid-cols-4"
        >
          <p className="md:col-span-4 text-sm font-medium">
            افزودن جزء دستی / تعدیل
          </p>
          <FormField id="itemKind" label="نوع">
            <select
              id="itemKind"
              className="w-full border border-ink/25 bg-paper px-2 py-1.5 text-sm"
              value={kind}
              onChange={(e) =>
                setKind(e.target.value as "ADJUSTMENT" | "DEDUCTION" | "EARNING")
              }
            >
              <option value="ADJUSTMENT">تعدیل</option>
              <option value="EARNING">مزایا (دستی)</option>
              <option value="DEDUCTION">کسورات (دستی)</option>
            </select>
          </FormField>
          <FormField id="itemLabel" label="عنوان">
            <Input
              id="itemLabel"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
            />
          </FormField>
          <FormField id="itemAmount" label="مبلغ">
            <Input
              id="itemAmount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </FormField>
          <div className="flex items-end">
            <Button type="submit" loading={loading} size="sm">
              افزودن
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
