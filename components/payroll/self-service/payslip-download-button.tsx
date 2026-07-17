"use client";

import { useState, useTransition } from "react";

import { downloadPayslipAction } from "@/lib/actions/payroll-employee";

type Props = {
  lineId: string;
};

export function PayslipDownloadButton({ lineId }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await downloadPayslipAction(lineId);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            window.location.assign(result.data.downloadPath);
          });
        }}
        className="border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper disabled:opacity-60"
      >
        {pending ? "در حال آماده‌سازی…" : "دانلود فیش PDF"}
      </button>
      {error ? <p className="text-xs text-signal">{error}</p> : null}
    </div>
  );
}
