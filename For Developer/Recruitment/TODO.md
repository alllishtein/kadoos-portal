# Recruitment — source inventory

## Schema / models
- [x] prisma/schema.prisma — `CooperationSubmission`, `CooperationSubmissionFile`, `CooperationSubmissionLicense`, `CooperationSubmissionSpecialty`, `CooperationSubmissionType`, `CooperationSoftwareSkill`, `RecruitmentEvent`, `RecruitmentNote`, `RecruitmentInterview` (+ recruitment enums)

## Sub-group A — Public intake / drafts / submit
- [x] lib/services/recruitment/drafts.ts
- [x] lib/services/recruitment/submit.ts
- [x] lib/services/recruitment/files.ts
- [x] lib/services/recruitment/queries.ts
- [x] lib/services/recruitment/repository.ts
- [x] lib/services/recruitment/errors.ts
- [x] lib/services/recruitment/notify.ts
- [x] lib/recruitment/license-entries.ts
- [x] lib/actions/recruitment.ts
- [x] lib/validations/recruitment.ts
- [x] lib/constants/recruitment.ts
- [x] lib/constants/cooperation.ts
- [x] lib/api/recruitment.ts
- [x] app/api/recruitment/drafts/route.ts
- [x] app/api/recruitment/drafts/[id]/route.ts
- [x] app/api/recruitment/drafts/[id]/files/route.ts
- [x] app/api/recruitment/drafts/[id]/files/[fileId]/route.ts
- [x] app/api/recruitment/drafts/[id]/submit/route.ts
- [x] app/api/recruitment/files/[fileId]/route.ts
- [x] app/(public)/cooperate/layout.tsx
- [x] app/(public)/cooperate/page.tsx
- [x] app/(public)/cooperate/[discipline]/page.tsx
- [x] app/(public)/cooperate/thanks/page.tsx
- [x] components/recruitment/discipline-hub.tsx
- [x] components/recruitment/cooperation-wizard.tsx
- [x] components/recruitment/license-checkbox-group.tsx
- [x] components/recruitment/license-competence-matrix.tsx

## Sub-group B — Admin review pipeline
- [x] lib/services/recruitment/review/permissions.ts
- [x] lib/services/recruitment/review/lifecycle.ts
- [x] lib/services/recruitment/review/status.ts
- [x] lib/services/recruitment/review/reviewer.ts
- [x] lib/services/recruitment/review/notes.ts
- [x] lib/services/recruitment/review/interviews.ts
- [x] lib/services/recruitment/review/events.ts
- [x] lib/services/recruitment/review/counters.ts
- [x] lib/services/recruitment/review/onboard-on-approve.ts
- [x] lib/services/recruitment/review/errors.ts
- [x] lib/services/recruitment/handoff.ts
- [x] lib/actions/recruitment-review.ts
- [x] lib/validations/recruitment-review.ts
- [x] lib/constants/recruitment-review.ts
- [x] app/api/admin/recruitment/route.ts
- [x] app/api/admin/recruitment/counters/route.ts
- [x] app/api/admin/recruitment/[id]/route.ts
- [x] app/api/admin/recruitment/[id]/status/route.ts
- [x] app/api/admin/recruitment/[id]/reviewer/route.ts
- [x] app/api/admin/recruitment/[id]/notes/route.ts
- [x] app/api/admin/recruitment/[id]/notes/[noteId]/route.ts
- [x] app/api/admin/recruitment/[id]/interviews/route.ts
- [x] app/api/admin/recruitment/[id]/interviews/[interviewId]/route.ts
- [x] app/api/admin/recruitment/[id]/open-ticket/route.ts
- [x] app/(app)/admin/recruitment/page.tsx
- [x] app/(app)/admin/recruitment/pipeline/page.tsx
- [x] app/(app)/admin/recruitment/[id]/page.tsx
- [x] components/recruitment/admin/submission-table.tsx
- [x] components/recruitment/admin/submission-filters.tsx
- [x] components/recruitment/admin/submission-detail.tsx
- [x] components/recruitment/admin/pipeline-counters.tsx
- [x] components/recruitment/admin/review-status-form.tsx
- [x] components/recruitment/admin/reviewer-assign-form.tsx
- [x] components/recruitment/admin/notes-panel.tsx
- [x] components/recruitment/admin/interview-panel.tsx
- [x] components/recruitment/admin/review-timeline.tsx
- [x] components/recruitment/admin/open-ticket-button.tsx

## Cross-links
- Ticket handoff → Tickets
- Onboard-on-approve → User Admin
- Search adapter: Global Search `adapters/recruitment.ts`
- Marketing careers page may link here (Website CMS)
