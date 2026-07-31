# RBAC — scripts (seed / coverage / verify) (ghesmat 4)

In file-ha script-haye CLI-e mostaghel hastand ke ba `npx tsx` run mishavand — seed-e system role-ha, ye gate-e informational baraye peida kardan-e code-haye ghadimi-ye role-based, va se script-e end-to-end-e verification baraye milestone-haye ADR-037 (M2/M3/M4). Hich-kodam dar request-e vaghei-e app run nemishavand, faghat local/CI. Label-ha kamelan Finglish-an.

## `scripts/seed-system-approles.ts`

**Kar chie:**
In ye CLI-e naazok ast ke faghat `seedSystemAppRoles` ra be tanhaee (bedune baghiye-ye seed-e kolli-e `prisma/seed.ts`) run mikonad — baraye vaghti-i ke database az ghabl data dared va faghat lazem ast system AppRole-ha (bad az deploy-e ye migration-e jadid) sync shavand, bedune inke tamam-e seed-e application (users-e test, dade-haye demo, etc.) dobare run shavand. `main()` ye `PrismaClient`-e jadid misazad, `seedSystemAppRoles(prisma)` ra await mikonad, `prisma.appRole.count()` ra chap mikonad baraye tayid-e sari-e "chand ta AppRole dar DB hast", va dar `finally` hamishe `$disconnect()` mikonad — hatta agar seed fail shavad, connection leak nemishavad.

**Tabe va export haye asli:**
`main()` — vorodi nadared, `.catch()` roo-yesh entry-point-e module ast; success: chap-e "seeded system AppRoles; count=N" va exit-code 0 (default); failure: `console.error(error)` va `process.exit(1)`.

**Kojaha estefade mishe va che asari dare:**
Operator-ha in ra be sorat-e dasti pas az deploy-e ye migration-e RBAC-related (masalan ye Role-e jadid be enum ezafe shode) run mikonan: `npx tsx scripts/seed-system-approles.ts`. Chon `seedSystemAppRoles` idempotent ast, run-e mokarrar mishkeli nadared — ama har run permission-haye system role-ha ra az roo-ye `LEGACY_ROLE_PERMISSIONS` (in-memory dar code) overwrite mikonad, pas agar admin-i (be tore ghair-mojaz, chon UI in ra block mikonad) permission-e ye system role ra dar DB dast-kari karde bashad, in script anra pak mikonad.

**Vabastegi ha:**
`seedSystemAppRoles` az `lib/auth/permissions/seed-system-roles`. `DATABASE_URL` (env, tavassot-e `PrismaClient` mostaghim khande mishavad) baraye ettesal be database-e hadaf — agar run beshe rooye database-e ghalat (masalan production be jaye staging), system role-ha rooye an database sync mishavand.

---

## `scripts/rbac-role-enum-coverage.ts`

**Kar chie:**
In script ye "soft gate"-e informational ast baraye peida kardan-e ja-hayee dar `lib/services` ke hanooz mostaghim `actor.role === "..."` ya `role === "..."` moghayese mikonand — yani code-i ke hanooz be `assertPermission`/`hasPermission` migreit nakarde. `main()` ba `execSync` ye `rg` (ripgrep) mizanad ba pattern `actor\.role\s*===|role\s*===\s*"` rooye `lib/services/**/*.ts`. Natije be khat taghsim mishavad, khat-haye khali hazf mishavand, ba'd har khat ke shamel-e yeki az `ALLOW_PATH_SUBSTRINGS` bashad (`/permissions.ts`, `/legacy-map.ts`, `/seed-system-roles.ts`, `/resolve.ts`, `/visibility.ts`, `/transitions.ts`, `/change-role.ts`, `/deactivate-user.ts`, `/onboard-on-approve.ts`) filter mishavad — in-ha "justified" hastand chon dalil-e mostanad daran (masalan `ticketWhereForRole` hanooz baraye halat-e "empty membership" niaz be role-nuance dared, ya `transitions.ts` UI status-helper-haye role-aware dared). Baghiye-ye khat-ha (hadaghal 80-taye avval) chap mishavand hamrah ba shomaresh-e kolli. Be tore default (bedune `--strict`), script hamishe `exit 0` midahad — faghat gozaresh mikonad. Agar `--strict` pass shavad va tedad-e hit-ha bishtar az sefr bashad, `process.exitCode = 1` set mishavad (baraye CI baraye jelo-giri az merge agar bekhahim in gate ra sakht konim).

**Tabe va export haye asli:**
`main()` — hich vorodi joz `process.argv` nadared; success: chap-e gozaresh + exit 0 (default) ya exit 1 (agar `--strict` va hit>0); failure-e system-i: agar `rg` mojood nabashad ya `execSync` throw konad, script bedune try/catch crash mikonad (in raftar-e amdi nist ama dar amal chon `|| true` dar shell command hast, aksar-e halat-ha fail-safe ast).

**Kojaha estefade mishe va che asari dare:**
Local-e developer-ha ya CI (agar entegration shode bashad) in ra baraye check-e kolli-e "chand ta masir hanooz Role-enum-based ACL dare" run mikonand. Chon `--strict` default nist, in script hich vaght fail-e build ra bedune tasmim-e explicit ijad nemikonad. Agar `ALLOW_PATH_SUBSTRINGS` natamam bashad (masalan ye file-e jadid-e justified ezafe shavad ama be in list ezafe nashavad), run-e `--strict` false-positive midahad va CI ra ghalat fail mikonad.

**Vabastegi ha:**
CLI-e `rg` (ripgrep) bayad dar `PATH` bashad. `execSync` ba `shell: "/bin/zsh"` mostaghim shell-e mahali ra estefade mikonad — agar in script rooye ye mohit-e bedune zsh (masalan ye Docker image-e minimal) run shavad, mitavanad fail shavad.

**Noktee mohem:**
Hadaf-e nahayi-e ADR-037 in ast ke ACL kamelan permission-based bashad — in script faghat "drift" ra andaze migirad, khodesh hich chizi ra fix nemikonad. Vojood-e in script neshan midahad ke migration hanooz kamel nashode va bakhshi az `lib/services` amdan (dar allowlist) hanooz be Role enum vabaste hastand.

---

## `scripts/verify-rbac-m2.ts`

**Kar chie:**
Ye script-e end-to-end-e kamel ast ke sanaryo-ye "custom AppRole baraye ye senior-architect-mesal pack" ra shabih-sazi mikonad va check mikonad ke tamam-e layer-haye ACL (resolve, domain permission-check-ha, nav visibility) hamahang amal mikonand. Ravand: `seedSystemAppRoles` run mishavad va check mishavad hadaghal 10 system AppRole vojood dared. Ba'd ye AppRole-e custom (`custom.verify_senior_architect`) upsert mishavad ba pack-e mokhtalef-e permission (finance + org + tickets-e mahdud). Ye user-e test (mobile `09129999001`) upsert mishavad va be in role assign mishavad (hamun pattern-e dasti-ye `assignAppRoleToUser`: ham `appRoleId` ham `role: compatibilityRole`). Ba'd `resolvePermissionSet(actor)` sedaa mishavad va check mishavad tamam-e key-haye pack dar natije hastand VA `users.manage` (ke dar pack nist) NIST. Ba'd chahar domain-helper (`hasFinanceAccess`, `hasCrmAdminAccess`, `hasUserAdminAccess`, `hasReviewAdminAccess`) seda mishavand ba entezar-e natayej-e mokhtalef (do ta bayad `true` bashand, do ta `false`). Ba'd `navVisible` (helper-e mahali-ye script ke `APP_NAV_ITEMS` ra migardad va check mikonad item `enabled` ast va agar `anyOf` dashte bashad, hadaghal yeki az key-hayash dar permission-set bashad) baraye chand nav-item check mishavad. Dar akhar ye "negative control" (user-e `EXTERNAL_USER` bedune appRoleId — pure legacy) check mishavad ke finance access nadashte bashad. Dar `finally`-mesal-e akhar (dar amal dakhel-e badan-e `main`), user va role-e ephemeral pak mishavand (`delete`, catch-e khata agar az ghabl pak shode bashad). Dar entha, tamam-e `checks` chap mishavand (PASS/FAIL) va agar hich fail-i bashad, `process.exitCode = 1`.

**Tabe va export haye asli:**
`main()` — entry-point; hich export-e digar-i nadared (module-e script, na library). Helper-e dakheli `navVisible(permissions, href)` — pure function baraye simulate kardan-e mantegh-e visibility-e nav bedune vabaste budan be render-e vaghei-e React.
Success: exit 0 va gozaresh-e "N/N passed". Failure: exit 1 agar hata yek check fail shavad, be hamrah-e list-e checks-e FAIL-shode dar output.

**Kojaha estefade mishe va che asari dare:**
Developer-ha in ra dasti run mikonand (`npx tsx scripts/verify-rbac-m2.ts`) baad az taghirat-e mohem dar `resolve.ts`, `legacy-map.ts`, ya domain permission-helper-ha, baraye etminan az inke Milestone-e M2-e ADR-037 hanooz kar mikonad. Side-effect-e vaghei rooye database dared (user va role-e vaghei create/delete mishavand) — agar script dar vasat crash konad (masalan exception ghabl az cleanup), user/role-e `custom.verify_senior_architect` / mobile `09129999001` dar DB baghi mimanand va run-e badi anha ra "upsert" mikonad (na duplicate misazad), pas self-healing ast ama tamiz nist ta run-e movaffagh-e badi.

**Vabastegi ha:**
`seedSystemAppRoles`, `resolvePermissionSet` az RBAC core. `hasCrmAdminAccess`, `hasFinanceAccess`, `hasReviewAdminAccess`, `hasUserAdminAccess` az char domain-e mokhtalef — in-ha khodeshan wrapper-haye kootah rooye `hasPermission`/`hasAnyPermission` hastand. `APP_NAV_ITEMS` az `lib/constants/app-nav` baraye check-e visibility.

---

## `scripts/verify-rbac-m3.ts`

**Kar chie:**
Mashabeh-e M2 ama baraye ye pack-e digar (payroll/operations/audit/notifications/website/dashboard) va ba domain-helper-haye mota-favot — hadaf-e in script tayid-e Milestone-e M3 ast: sath-haye jadid-e ACL ke dar M2 pushesh nadadand. Sanaryo: `custom.verify_ops_platform` role, mobile `09129999002`. Pas az assign, `resolvePermissionSet` va check-e "hich key-ee gum nashode". Ba'd shesh domain-helper (`hasPayrollAdminAccess`, `hasMissionAccess`, `hasSiteVisitAccess`, `hasAuditAdminAccess`, `hasNotificationAdminAccess`, `canAccessWebsiteCmsAsync`) va se `canSearchType` (baraye `PAYROLL_RUN`, `MISSION`, `AUDIT_EVENT` — bayad true, va yek negative baraye `TRANSACTION` — bayad false chon `finance.read` dar pack nist). Ba'd `getDashboardWidgetsForActor(actor)` seda mishavad va check mishavad widget-haye `payroll`/`operations` hastand ama `finance`/`recruitment` nistand. Dar nahayat chand nav-item check mishavand (payroll/missions/audit/notifications/website bayad visible, financial bayad hidden). Negative control-e akhar: user-e `EXTERNAL_USER` bedune appRoleId bayad payroll/missions/audit ra nadashte bashad. Cleanup mashabeh-e M2.

**Tabe va export haye asli:**
`main()` — hamun pattern-e M2; `navVisible` mojaddadan dar in file be tore mostaghel tarif shode (copy-paste, na import-e moshtarak — yani agar mantegh-e navVisible dar app-nav taghir konad, do ja bayad sync bemanand).

**Kojaha estefade mishe va che asari dare:**
Mashabeh-e M2 — developer-ha in ra pas az taghirat-e mota-aser rooye payroll/ops/audit/notifications/website/dashboard permission-gate-ha run mikonand. Chon in script `getDashboardWidgetsForActor` ra mostaghim seda mizanad, agar shekl-e widget-e dashboard (`id`) taghir konad, script bayad be-roz shavad.

**Vabastegi ha:**
`seedSystemAppRoles`, `resolvePermissionSet`. Domain permission-helper-haye shesh-ganeh (audit/dashboard/notifications/operations/payroll/search/website). `APP_NAV_ITEMS`.

---

## `scripts/verify-rbac-m4.ts`

**Kar chie:**
In script ba do script-e ghabli mota-favot ast — be jaye check-e permission-set-e sadeh, tamarkoz rooye "visibility-e tiket" dared ke ye hybrid-e Role+permission ast (dar `lib/services/crm/visibility.ts`, ke amdan dar allowlist-e `rbac-role-enum-coverage.ts` hast chon hanooz role-nuance lazem dared). Ravand: `custom.verify_ticket_support` role ba pack `tickets.read_dept`/`create`/`manage_status`/`reassign`/`notifications.self`. User `09129999003` be in role assign mishavad. Check mishavad `canCreateTicket`, `canMutateTicketStatus`, `canReassignTicket` hame `true` bashand. `ticketWhereForRole(actor)` seda mishavad va check mishavad shape-esh ye filter-e "department slug === general" bashad (yani "read_dept" bedune membership-e khas defaults be dept-e omumi). Ba'd ye role-e dovom (`custom.verify_ticket_own`, faghat `tickets.read_own`+`create`+`notifications.self`) misazad va check mikonad `ticketWhereForRole` in bar ye filter-e `createdById === user.id` midahad (scope-e "faghat mal-e khodam"), va `canReassignTicket` baraye in actor `false` bashad (chon `tickets.reassign` nadarad). Dar akhar, ye "legacy" actor (`EXTERNAL_USER` bedune appRoleId) check mishavad ke bayad hanooz betavanad ticket besazad (az tarigh-e `LEGACY_ROLE_PERMISSIONS.EXTERNAL_USER` ke `tickets.create` dared) va scope-esh `createdById` bashad. Cleanup har do role va user ra pak mikonad.

**Tabe va export haye asli:**
`main()` — hamun pattern; hich helper-e mahali-ye ezafe (mesle `navVisible`) nadared chon focus rooye visibility-e ticket ast na nav.

**Kojaha estefade mishe va che asari dare:**
Developer-ha in ra pas az taghir dar `lib/services/crm/visibility.ts` ya permission-key-haye `tickets.*` run mikonand. In script dar amal contract-e "che shekli-e where-clause bayad az ticketWhereForRole biad baraye har combination-e permission" ra lock mikonad — agar shape-e in where-clause taghir konad (masalan az `department.slug` be ye field-e digar), script bayad hamzaman update shavad va gar-na hamishe fail midahad hatta agar mantegh-e vaghei dorost bashad.

**Vabastegi ha:**
`seedSystemAppRoles` baraye baseline. `canCreateTicket`, `canMutateTicketStatus`, `canReassignTicket`, `ticketWhereForRole` az `lib/services/crm/visibility` — in-ha hala-hala hybrid-e Role+permission hastand, na permission-e khales.

**Noktee mohem:**
Comment-e file va in dastan neshan midahad ke ACL-e tiket-ha hanooz be tore kamel be `assertPermission`-e khales migreit nakarde — `visibility.ts` hanooz gah az `actor.role` mostaghim estefade mikonad (baraye halat-haye ke membership-e dept khali ast). In script hamun "contract"-e in hybrid-model ra lock mikonad ta refactor-haye ayande anra be tore natakhaste khaeb nakonand.
