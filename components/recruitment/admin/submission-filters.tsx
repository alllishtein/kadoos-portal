import Link from "next/link";
import type {
  CooperationSubmissionStatus,
  Discipline,
  SoftwareTool,
  SpecialtyCode,
  TicketStatus,
} from "@prisma/client";

import {
  DISCIPLINE_LABELS_FA,
  SOFTWARE_LABELS,
  SPECIALTY_LABELS_FA,
  TEHRAN_DISTRICTS,
} from "@/lib/constants/recruitment";
import { COOPERATION_STATUS_LABELS_FA } from "@/lib/constants/cooperation";
import { TICKET_STATUS_LABELS_FA } from "@/lib/constants/tickets";

type SubmissionFiltersProps = {
  values: {
    discipline?: string;
    specialty?: string;
    software?: string;
    district?: string;
    status?: string;
    ticketStatus?: string;
    hasTicket?: string;
    createdFrom?: string;
    createdTo?: string;
    q?: string;
  };
};

export function SubmissionFilters({ values }: SubmissionFiltersProps) {
  return (
    <form method="get" className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-3">
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        جستجو
        <input
          name="q"
          defaultValue={values.q ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        رشته
        <select
          name="discipline"
          defaultValue={values.discipline ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          {(Object.keys(DISCIPLINE_LABELS_FA) as Discipline[]).map((d) => (
            <option key={d} value={d}>
              {DISCIPLINE_LABELS_FA[d]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تخصص
        <select
          name="specialty"
          defaultValue={values.specialty ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          {(Object.keys(SPECIALTY_LABELS_FA) as SpecialtyCode[]).map((s) => (
            <option key={s} value={s}>
              {SPECIALTY_LABELS_FA[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        نرم‌افزار
        <select
          name="software"
          defaultValue={values.software ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          {(Object.keys(SOFTWARE_LABELS) as SoftwareTool[]).map((s) => (
            <option key={s} value={s}>
              {SOFTWARE_LABELS[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        منطقه
        <select
          name="district"
          defaultValue={values.district ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          {TEHRAN_DISTRICTS.map((d) => (
            <option key={d.code} value={d.code}>
              {d.labelFa}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        وضعیت درخواست
        <select
          name="status"
          defaultValue={values.status ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">غیر پیش‌نویس</option>
          {(Object.keys(COOPERATION_STATUS_LABELS_FA) as CooperationSubmissionStatus[]).map(
            (s) => (
              <option key={s} value={s}>
                {COOPERATION_STATUS_LABELS_FA[s]}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        وضعیت تیکت
        <select
          name="ticketStatus"
          defaultValue={values.ticketStatus ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          {(Object.keys(TICKET_STATUS_LABELS_FA) as TicketStatus[]).map((s) => (
            <option key={s} value={s}>
              {TICKET_STATUS_LABELS_FA[s]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تیکت
        <select
          name="hasTicket"
          defaultValue={values.hasTicket ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه</option>
          <option value="true">دارد</option>
          <option value="false">ندارد</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        از تاریخ
        <input
          type="date"
          name="createdFrom"
          defaultValue={values.createdFrom ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تا تاریخ
        <input
          type="date"
          name="createdTo"
          defaultValue={values.createdTo ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="h-9 border border-blueprint bg-blueprint px-4 text-sm text-paper"
        >
          اعمال فیلتر
        </button>
        <Link href="/admin/recruitment" className="h-9 border border-ink/25 px-3 text-sm leading-9">
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
