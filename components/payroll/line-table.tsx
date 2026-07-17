"use client";

type LineRow = {
  id: string;
  employeeNumber: string;
  employeeName: string | null;
  grossAmount: unknown;
  deductionsTotal: unknown;
  advanceRecoveryTotal: unknown;
  netAmount: unknown;
};

type Props = {
  lines: LineRow[];
  selectedLineId?: string;
  onSelect: (lineId: string) => void;
};

function money(v: unknown) {
  return Number(v).toLocaleString("fa-IR");
}

export function LineTable({ lines, selectedLineId, onSelect }: Props) {
  return (
    <div className="overflow-x-auto border border-ink/15">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="border-b border-ink/15 bg-paper-dim">
          <tr>
            <th className="px-3 py-2 text-start font-medium">شماره کارمند</th>
            <th className="px-3 py-2 text-start font-medium">نام</th>
            <th className="px-3 py-2 text-start font-medium">ناخالص</th>
            <th className="px-3 py-2 text-start font-medium">کسورات</th>
            <th className="px-3 py-2 text-start font-medium">مساعده</th>
            <th className="px-3 py-2 text-start font-medium">خالص</th>
          </tr>
        </thead>
        <tbody>
          {lines.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-6 text-ink-soft">
                ردیفی وجود ندارد. ابتدا تولید کنید.
              </td>
            </tr>
          ) : (
            lines.map((line) => {
              const selected = line.id === selectedLineId;
              return (
                <tr
                  key={line.id}
                  className={`cursor-pointer border-b border-ink/10 ${
                    selected ? "bg-line/15" : "hover:bg-paper-dim/60"
                  }`}
                  onClick={() => onSelect(line.id)}
                >
                  <td
                    className="px-3 py-2 font-mono text-blueprint"
                    data-latin-nums="true"
                  >
                    {line.employeeNumber}
                  </td>
                  <td className="px-3 py-2">{line.employeeName ?? "—"}</td>
                  <td className="px-3 py-2 font-mono" data-latin-nums="true">
                    {money(line.grossAmount)}
                  </td>
                  <td className="px-3 py-2 font-mono" data-latin-nums="true">
                    {money(line.deductionsTotal)}
                  </td>
                  <td className="px-3 py-2 font-mono" data-latin-nums="true">
                    {money(line.advanceRecoveryTotal)}
                  </td>
                  <td className="px-3 py-2 font-mono" data-latin-nums="true">
                    {money(line.netAmount)}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
