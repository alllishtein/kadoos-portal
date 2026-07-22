-- Backfill approved applicants (runs after enum value is committed)
UPDATE "User" AS u
SET
  role = 'COLLABORATING_ENGINEER',
  "accountKind" = COALESCE(u."accountKind", 'ENGINEER')
FROM "CooperationSubmission" AS s
WHERE u.role = 'EXTERNAL_USER'
  AND (
    s."promotedUserId" = u.id
    OR s."userId" = u.id
  )
  AND s.status = 'APPROVED';
