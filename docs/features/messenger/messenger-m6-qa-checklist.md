# Messenger M6 — Manual QA Checklist

> **Status:** Ready for operator smoke  
> **Date:** 2026-07-28  
> **Scope:** Docs-only closeout of Messenger M1–M5 (no code changes)  
> **Plan:** `docs/features/messenger/messenger-implementation-plan.md` · **ADR:** ADR-038  
> **Reports:** `docs/features/messenger/messenger-m2-report.md` … `docs/features/messenger/messenger-m5-report.md`

Use two staff browsers/sessions where a step says “User A / User B.” Prefer
distinct non-external roles (e.g. OPERATIONS_MANAGER + CRM_SUPPORT_AGENT). Mark
each step Pass / Fail / N/A.

---

## Manual smoke checklist

### A. Department room auto-creation / CRM sync

1. As HR_MANAGER or SUPER_ADMIN, create a new active department with a manager
   assigned → open `/messenger` as that manager → a `DEPARTMENT` room for the
   new department appears; manager is a member (ADMIN).  
2. Assign a staff operator to that department → as the operator, refresh
   `/messenger` → operator appears in the room member strip and can open the
   thread.  
3. Remove that operator (respecting last-operator invariants) → operator no
   longer sees the department room in inbox (or loses membership on next sync
   view); ops-manager / SUPER_ADMIN membership is unchanged.  
4. Change the department `managerId` to another staff user → new manager is in
   the room as ADMIN; previous manager membership follows sync rules (still
   present only if still an operator or protected role).  
5. Optional ops backfill: run `npx tsx scripts/sync-department-chat-rooms.ts`
   against a DB with existing departments → script reports synced counts; no
   request path auto-runs this.

### B. Ops-manager / SUPER_ADMIN omnipresence

6. As OPERATIONS_MANAGER, open any `DEPARTMENT` / `GROUP` / `CHANNEL` room →
   appear in the member list as ADMIN.  
7. Create a new `GROUP` and a new `CHANNEL` under `/admin/messenger` → every
   active OPERATIONS_MANAGER and SUPER_ADMIN is auto-added as ADMIN on both.  
8. Attempt to remove an OPERATIONS_MANAGER or SUPER_ADMIN from a room member
   panel → UI/API rejects (CONFLICT / forbidden); membership remains.  
9. As SUPER_ADMIN, confirm the same omnipresence and removal protection on a
   room you did not create.

### C. GROUP vs CHANNEL postPolicy + composer gating

10. Create a `GROUP` (default `ALL_MEMBERS`) → add a non-admin MEMBER → as that
    member, open the thread → composer is available; send succeeds.  
11. Create a `CHANNEL` with `ADMINS_ONLY` (or update an existing channel) → as a
    MEMBER (not ADMIN), open the thread → read-only banner instead of composer;
    send API returns forbidden if forced.  
12. As a room ADMIN on that channel → composer is available and send succeeds.  
13. Confirm `DEPARTMENT` rooms stay `ALL_MEMBERS` (postPolicy not flipped to
    ADMINS_ONLY via admin UI).

### D. DEPARTMENT_LEADER admin scope

14. As DEPARTMENT_LEADER (manager of department D1 only), open
    `/admin/messenger` → list shows only rooms in that leader’s manage scope
    (department-scoped GROUP/CHANNEL as designed); not the full ops-manager
    catalog.  
15. As DEPARTMENT_LEADER, attempt to open/edit a room belonging to another
    department (direct URL or API) → denied.  
16. As OPERATIONS_MANAGER / SUPER_ADMIN, confirm full admin list still works.

### E. Send → receipts → unread badge (two sessions)

17. User A and User B are both members of the same room. Note User B’s sidebar
    messenger unread badge and inbox room unread count.  
18. User A sends a message while User B is **not** on that thread → User B’s
    badge / inbox unread increases (after focus/route refresh or poll).  
19. User B opens the thread → messages load; after mark-read, User B’s unread
    badge and that room’s unread count decrease (ideally to zero for that
    room).  
20. User A does **not** receive an unread bump for their own message.  
21. Confirm delivered/read path: after User B opens the thread (read API),
    receipt state is consistent with M2 semantics (`markRead` / unread count
    service — no need to inspect DB unless debugging a failure).

### F. Presence (heartbeat / online / last seen)

22. User A and User B open `/messenger` (or a thread) → presence strip shows
    online indicator (“آنلاین”) for the other user within a short wait
    (heartbeat ~30s; online window = lastSeen within ~2 minutes).  
23. User B closes the messenger tab/window entirely → wait ~2+ minutes → User A
    refresh/poll shows User B offline with last-seen text (e.g. “X دقیقه پیش”),
    not “آنلاین”.  
24. User B returns to `/messenger/**` → heartbeat resumes → online again.

### G. MESSAGE_RECEIVED notification + preferences

25. User A sends a message in a shared room → User B sees a `MESSAGE_RECEIVED`
    in-app notification (bell and/or `/notifications`) with room/author/preview
    and link to `/messenger/[roomId]`.  
26. User A (author) does **not** receive that notification for their own send.  
27. As User B, open notification preferences → disable IN_APP for category
    **پیام‌رسان / MESSENGER** → User A sends again → User B does not get a new
    in-app delivery for that event (SKIPPED / absent in inbox per emit rules).  
28. Re-enable MESSENGER IN_APP → subsequent messages notify again.  
29. Confirm no SMS/EMAIL delivery rows are required for chat in v1 (IN_APP
    only).

### H. EXTERNAL_USER access denial

30. Log in as EXTERNAL_USER → sidebar has no “پیام‌رسان” / messenger admin
    entries.  
31. Navigate directly to `/messenger` and `/messenger/[anyRoomId]` → redirected
    or denied (no thread content).  
32. Call messenger APIs (e.g. `GET /api/messenger/inbox`, send message) as
    EXTERNAL_USER → 401/403 / forbidden — no data leak.

### I. CRM Admin regression (frozen module)

33. Create / update / deactivate a company → same success and CONFLICT behavior
    as before Messenger M5.  
34. Create / update / deactivate a project and assign/unassign a project member
    → unchanged.  
35. Create / update department and assign/remove operators → CRM Admin UX and
    errors unchanged; messenger sync is best-effort only (CRM mutation must
    succeed even if sync would fail).  
36. Spot-check tickets / ops / payroll pages still load (no unintended coupling).

---

## Sign-off

| Item | Value |
|------|--------|
| Operator | |
| Environment | |
| Date | |
| Overall | Pass / Fail |
| Failed steps | |
| Notes | |

---

## Related

- Plan: `docs/features/messenger/messenger-implementation-plan.md`
- ADR: `docs/architecture/ADR-038-messenger-bounded-context.md`
- Milestone reports: `docs/features/messenger/messenger-m2-report.md` … `docs/features/messenger/messenger-m5-report.md`
