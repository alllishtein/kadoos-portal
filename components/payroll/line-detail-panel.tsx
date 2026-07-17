"use client";

import { useMemo, useState } from "react";

import { LineItemEditor } from "@/components/payroll/line-item-editor";
import { LineTable } from "@/components/payroll/line-table";

type ItemRow = {
  id: string;
  kind: "EARNING" | "DEDUCTION" | "ADVANCE_RECOVERY" | "ADJUSTMENT";
  source:
    | "BASE_SALARY"
    | "COMPENSATION_COMPONENT"
    | "ADVANCE"
    | "MANUAL"
    | "EXTENSION_HOOK";
  label: string;
  amount: unknown;
  isTaxable: boolean;
};

type LineRow = {
  id: string;
  employeeNumber: string;
  employeeName: string | null;
  grossAmount: unknown;
  deductionsTotal: unknown;
  advanceRecoveryTotal: unknown;
  netAmount: unknown;
  notes: string | null;
  items: ItemRow[];
};

type Props = {
  runId: string;
  lines: LineRow[];
  canAdjust: boolean;
};

export function LineDetailPanel({ runId, lines, canAdjust }: Props) {
  const [selectedLineId, setSelectedLineId] = useState<string | undefined>(
    lines[0]?.id,
  );

  const selected = useMemo(
    () => lines.find((l) => l.id === selectedLineId) ?? lines[0],
    [lines, selectedLineId],
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-sm font-bold">ردیف‌های حقوق</p>
        <LineTable
          lines={lines}
          selectedLineId={selected?.id}
          onSelect={setSelectedLineId}
        />
      </div>
      {selected ? (
        <div className="border border-ink/15 p-4">
          <p className="mb-3 text-sm font-bold">
            جزئیات ردیف{" "}
            <span className="font-mono" data-latin-nums="true">
              {selected.employeeNumber}
            </span>
            {selected.employeeName ? ` — ${selected.employeeName}` : ""}
          </p>
          <LineItemEditor
            runId={runId}
            lineId={selected.id}
            items={selected.items}
            canAdjust={canAdjust}
          />
        </div>
      ) : null}
    </div>
  );
}
