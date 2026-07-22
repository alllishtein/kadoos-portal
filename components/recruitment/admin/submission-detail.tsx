import Link from "next/link";
import type {
  CooperationSubmissionFileType,
  CooperationSubmissionStatus,
  Discipline,
  RecruitmentEventType,
  Role,
  SpecialtyCode,
  TicketStatus,
} from "@prisma/client";

import { InterviewPanel } from "@/components/recruitment/admin/interview-panel";
import { NotesPanel } from "@/components/recruitment/admin/notes-panel";
import { OpenTicketButton } from "@/components/recruitment/admin/open-ticket-button";
import { ReviewStatusForm } from "@/components/recruitment/admin/review-status-form";
import { ReviewTimeline } from "@/components/recruitment/admin/review-timeline";
import { ReviewerAssignForm } from "@/components/recruitment/admin/reviewer-assign-form";
import { TicketStatusBadge } from "@/components/tickets/ticket-status-badge";
import {
  COOPERATION_FILE_TYPE_LABELS_FA,
  COOPERATION_STATUS_LABELS_FA,
} from "@/lib/constants/cooperation";
import { DISCIPLINE_LABELS_FA, SPECIALTY_LABELS_FA } from "@/lib/constants/recruitment";
import { canChangeStatus } from "@/lib/services/recruitment/review/permissions";

type DetailProps = {
  actor: { id: string; role: Role };
  reviewers: Array<{ id: string; name: string | null; mobile: string }>;
  submission: {
    id: string;
    fullName: string;
    mobile: string;
    email: string | null;
    cityArea: string | null;
    tehranDistrict: string | null;
    discipline: Discipline;
    status: CooperationSubmissionStatus;
    portfolioUrl: string | null;
    notes: string | null;
    assignedReviewerId: string | null;
    specialties: Array<{ specialty: SpecialtyCode }>;
    files: Array<{
      id: string;
      type: CooperationSubmissionFileType;
      fileName: string;
      sizeBytes: number;
    }>;
    tickets: Array<{
      id: string;
      subject: string;
      status: TicketStatus;
      createdAt: Date | string;
    }>;
    events: Array<{
      id: string;
      type: RecruitmentEventType;
      meta: unknown;
      createdAt: Date | string;
      actor: { name: string | null; mobile: string } | null;
    }>;
    reviewNotes: Array<{
      id: string;
      body: string;
      createdAt: Date | string;
      author: { name: string | null; mobile: string };
    }>;
    interviews: Array<{
      id: string;
      scheduledAt: Date | string;
      location: string | null;
      notes: string | null;
      cancelledAt: Date | string | null;
    }>;
  };
};

export async function SubmissionDetail({
  actor,
  reviewers,
  submission,
}: DetailProps) {
  const ticket = submission.tickets[0] ?? null;
  const readOnly = submission.status === "ARCHIVED";
  const statusAllowed = await canChangeStatus(
    actor,
    submission.assignedReviewerId,
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-4">
        <section className="border border-ink/20 p-4">
          <h2 className="font-mono text-[10px] tracking-wider text-ink-soft">
            {"// APPLICANT"}
          </h2>
          <p className="mt-2 text-lg font-semibold">{submission.fullName}</p>
          <p className="font-mono text-sm text-ink-soft" dir="ltr">
            {submission.mobile}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-ink-soft">
            <div>
              <dt>رشته</dt>
              <dd className="text-ink">{DISCIPLINE_LABELS_FA[submission.discipline]}</dd>
            </div>
            <div>
              <dt>وضعیت</dt>
              <dd className="text-ink">
                {COOPERATION_STATUS_LABELS_FA[submission.status]}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-ink-soft">
            تخصص‌ها:{" "}
            {submission.specialties
              .map((s) => SPECIALTY_LABELS_FA[s.specialty])
              .join("، ") || "—"}
          </p>
          {submission.portfolioUrl ? (
            <p className="mt-2 text-sm">
              <a href={submission.portfolioUrl} target="_blank" rel="noreferrer" className="underline">
                لینک نمونه کار
              </a>
            </p>
          ) : null}
        </section>

        <section className="border border-ink/20 p-4">
          <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft">
            {"// FILES"}
          </h2>
          {submission.files.length === 0 ? (
            <p className="text-sm text-ink-soft">فایلی نیست.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {submission.files.map((file) => (
                <li key={file.id} className="flex justify-between gap-2 text-sm">
                  <span>
                    {COOPERATION_FILE_TYPE_LABELS_FA[file.type]} — {file.fileName}
                  </span>
                  <a href={`/api/recruitment/files/${file.id}`} className="text-xs underline">
                    دانلود
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-ink/20 p-4">
          <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft">
            {"// NOTES"}
          </h2>
          <NotesPanel
            submissionId={submission.id}
            notes={submission.reviewNotes}
            readOnly={readOnly}
          />
        </section>

        <section className="border border-ink/20 p-4">
          <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft">
            {"// INTERVIEWS"}
          </h2>
          <InterviewPanel
            submissionId={submission.id}
            interviews={submission.interviews}
            readOnly={readOnly}
          />
        </section>

        <section className="border border-ink/20 p-4">
          <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft">
            {"// TIMELINE"}
          </h2>
          <ReviewTimeline events={submission.events} />
        </section>
      </div>

      <aside className="flex flex-col gap-4">
        <div className="border border-ink/20 p-4">
          <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft">
            {"// STATUS"}
          </h2>
          <ReviewStatusForm
            submissionId={submission.id}
            currentStatus={submission.status}
            canChange={statusAllowed}
            readOnly={readOnly}
          />
        </div>

        <div className="border border-ink/20 p-4">
          <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft">
            {"// REVIEWER"}
          </h2>
          <ReviewerAssignForm
            submissionId={submission.id}
            currentReviewerId={submission.assignedReviewerId}
            reviewers={reviewers}
            readOnly={readOnly}
          />
        </div>

        <div className="border border-ink/20 p-4">
          <h2 className="mb-3 font-mono text-[10px] tracking-wider text-ink-soft">
            {"// TICKET"}
          </h2>
          {ticket ? (
            <div className="mt-1 flex flex-col gap-2">
              <TicketStatusBadge status={ticket.status} />
              <Link
                href={`/tickets/${ticket.id}`}
                className="text-sm font-medium underline-offset-2 hover:underline"
              >
                {ticket.subject}
              </Link>
            </div>
          ) : (
            <p className="text-sm text-ink-soft">تیکت مرتبطی نیست.</p>
          )}
          <div className="mt-4">
            <OpenTicketButton
              submissionId={submission.id}
              existingTicketId={ticket?.id}
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
