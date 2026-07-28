# Profile extension — optimized avatars + full staff profile

> **Status:** COMPLETE (2026-07-28)

## Avatar optimization

- Input JPEG/PNG/WebP up to 5MB
- Server-side `sharp`: rotate → center cover crop → 512×512 → WebP q80
- Stored under `avatars/{userId}/{uuid}.webp`

## Full self-service profile

| Section | Fields |
|---------|--------|
| Personal | name, email, titleFa, bio, cityArea, tehranDistrict (mobile read-only) |
| Work | discipline, yearsExperience, license*, specialties, softwareSkills, portfolioUrl, workSummary |
| Resume | RESUME (replace) + CERTIFICATE files (PDF/DOC/DOCX ≤ 8MB) |

## Schema

- `UserStaffProfile` (1:1)
- `UserProfileSoftwareSkill`
- `UserProfileFile` + `UserProfileFileKind`

Payroll `EmployeeProfile` remains admin-only.
