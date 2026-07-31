import type { TransactionType } from "@prisma/client";

import {
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";

export type CheckCalendarStatus = "PENDING" | "OVERDUE";

export type CheckCalendarEvent = {
  kind: "CHECK";
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  checkDueDate: Date;
  href: string;
  status: CheckCalendarStatus;
  transactionNumber: string;
  companyLabel: string | null;
};

type CheckEventRow = {
  id: string;
  transactionNumber: string;
  type: TransactionType;
  amount: { toString(): string } | number;
  checkDueDate: Date;
  companyLabel: string | null;
  company: { name: string } | null;
};

function startOfLocalDay(d = new Date()): Date {
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  return day;
}

export function checkToCalendarEvent(
  row: CheckEventRow,
  today = startOfLocalDay(),
): CheckCalendarEvent {
  const companyLabel = row.company?.name ?? row.companyLabel;
  const typeLabel = TRANSACTION_TYPE_LABELS_FA[row.type];
  const title = companyLabel
    ? `${row.transactionNumber} — ${typeLabel} — ${companyLabel}`
    : `${row.transactionNumber} — ${typeLabel}`;

  const due = startOfLocalDay(row.checkDueDate);
  const status: CheckCalendarStatus =
    due.getTime() < today.getTime() ? "OVERDUE" : "PENDING";

  return {
    kind: "CHECK",
    id: row.id,
    title,
    amount: Number(row.amount),
    type: row.type,
    checkDueDate: row.checkDueDate,
    href: `/admin/financial/${row.id}`,
    status,
    transactionNumber: row.transactionNumber,
    companyLabel,
  };
}
