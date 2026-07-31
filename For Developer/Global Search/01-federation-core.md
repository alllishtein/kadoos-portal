# Global Search — federation core (ghesmat 1)

In file-ha moteor-e markazi-e Global Search hastan: query parse, orchestration-e federated, ranking, va enum-e type-ha. Label-ha kamelan Finglish-an.

## `lib/services/search/service.ts`

**Kar chie:**
In file entry point-e asli-e Global Search hast — tabe `globalSearch(actor, raw)` ke ADR-029 ro pياده mikone. Aval `parseSearchQuery` raw query-ro ba `searchQuerySchema` (Zod) safeParse mikone; agar invalid bashe, `SearchServiceError` code `VALIDATION` throw mishe. Ba'd hamzaman (`Promise.all`) do kar anjam mishe: (1) `resolveExactHits` baraye peida kardan-e exact match-ha (masalan CUID ya shomare-ye TRX-/PAY-) va (2) fan-out be tamam-e adapter-haye majaz (`adaptersForRequest`) baraye federated search. Har adapter dar `try/catch` jodagane run mishe — agar yeki fail she, faghat hamun adapter array-e khali barmigardune va error console log mishe, baghiye adapter-ha ta'sir nemibinan (graceful degradation). Natije-ye federated ba `dedupeAgainstExact` (hazf-e hit-hayi ke ghablan dar exact residetne) va `compareHits` (score nozooli, ba'd id) sort mishe, ba'd `normalizeScores` score-ha ro be 0..1 normalize mikone va score-e federated ro hatman zir-e 0.999 negah midare ta ba score=1-e exact hits ghati nashe. Dar akhar exact + federated merge mishan va slice(offset, offset+limit) baraye pagination anjam mishe.

**Tabe va export haye asli:**
`globalSearch(actor, raw)` — tanha export. Voroodi: `Actor` (id + role) va raw query (URLSearchParams entries). Khorooji: `SearchResponse` shamel `query`, `total`, `results`. Internal helper-haye `parseSearchQuery` va `compareHits` export nemishan.

**Kojaha estefade mishe va che asari dare:**
`app/api/search/route.ts` (`GET /api/search`) tanha caller-e in tabe hast. Agar `globalSearch` order-e "exact ghabl az federated" ro avaz kone, exact hit-ha momkene tekrari dar federated ham zaher beshan (chon dedupe faghat yek taraf anjam mishe). Agar Promise.all-e adapter-ha be jaye jodagane catch, hamash ro yekja catch kone, yek adapter-e kond ya khata-dar mitune kolle search-ro fail kone.

**Vabastegi ha:**
`Actor` az `lib/services/crm/visibility` baraye actor shape. `dto.ts` baraye schema, type-ha, normalizeScores. `exact-resolvers.ts` baraye exact match. `registry.ts` baraye list-e adapter-haye majaz.

**Noktee mohem:**
Score-e federated hamishe zir-e 1 negah dashte mishe (`Math.min(hit.score, 0.999)`) ta UI betune ba `score === 1` tashkhis bede ke kodoom hit "exact" bood — in yek implicit contract beyne service va component-e `search-group.tsx` ast; agar in cap bardashte beshe, grouping-e "تطابق دقیق" dar UI kharab mishe.

---

## `lib/services/search/registry.ts`

**Kar chie:**
In file list-e sabet-e hame-ye adapter-haye domain (`SEARCH_ADAPTERS`) ro tarif mikone va tabe `adaptersForRequest` ro midahad ke barresi mikone kodoom adapter-ha baraye in actor-e khas dar dastres hastan. Har adapter yek `id`, list-e `types` (che `SearchEntityType`-hayi mitune barmigardune), va tabe `search` dare. `adaptersForRequest` baraye har adapter, har type-e dakheleshun ro ba `canSearchType` (async, RBAC-based) check mikone; agar hich type-i majaz nabashe, adapter kolan hazf mishe. Agar `types` filter-e caller ba hich kodoom az allowed types-e adapter overlap nadashte bashe, adapter ham hazf mishe. In do-marhale-i filter (per-adapter × per-type) baes mishe ke masalan actor-i ke faghat `EMPLOYEE` mibine ama na `PAYROLL_RUN`, hanooz adapter-e payroll-ro seda bezane vali natije-ye PAYROLL_RUN-esh dar service.ts filter beshe.

**Tabe va export haye asli:**
Type `SearchAdapterId` — union-e sabet-e 10 id (`users`, `companies`, ..., `audit`). Type `SearchAdapter` — shape `{ id, types, search }`. `SEARCH_ADAPTERS` — array-e sabet-e 10 adapter object, har kodoom `search` ro be tabe-ye vaghei-e module-e khodesh (masalan `searchUsers`) wire mikone. `adaptersForRequest(actor, types?)` — async, khorooji list-e `SearchAdapter[]` ke actor majaz be didanshun ast va ba filter-e type overlap darad.

**Kojaha estefade mishe va che asari dare:**
Faghat `service.ts` in ro seda mizanad. Agar adapter-e jadid ezafe she vali be in list ezafe nashavad, hichvaght dar federated search zaher nemishavad — hich error-i ham nemidahad, faghat "khamoosh" mimanad. Agar `types` array-e yek adapter ghalat set beshe (masalan payroll faghat `EMPLOYEE` bede na `PAYROLL_RUN`), an type digar hargez az tarigh-e in adapter search nemishavad, hatta agar `search` khodesh natije bedahad.

**Vabastegi ha:**
Tamam-e 10 file-e `adapters/*.ts` baraye tabe-haye `search*`. `permissions.ts` baraye `canSearchType`. `dto.ts` baraye type-haye `SearchEntityType`/`SearchHit`. `Actor` az `crm/visibility`.

**Noktee mohem:**
`adaptersForRequest` khodesh await-e `canSearchType` ro dar loop-e nested anjam midahad (nested for-of + await) — dar bad-tarin halat baraye 10 adapter × ~2 type miangin, chandin resolve-e RBAC dar yek request ejra mishavad; in ba dide-ye graceful degradation-e service.ts hamkhani darad chon har check-e permission mostaghel ast va hich Prisma query-e sangin nist.

---

## `lib/services/search/dto.ts`

**Kar chie:**
In file "single source of truth"-e Global Search baraye type-ha, constant-ha, schema-ye validation, va tabe-haye ranking-e moshtarak ast. `SEARCH_ENTITY_TYPES` list-e sabet-e 11 entity type ast ke `SearchEntityType` union azash mishe. `SearchHit` shape-e normalize-shode-ye har natije (id, type, title, subtitle, description, href, score). `DOMAIN_WEIGHTS` vazn-e sabet-e har domain ra baraye ranking mide (masalan TICKET=100, AUDIT_EVENT=40) — in vazn baes mishe domain-haye mohem-tar (tiket, proje) bala-tar az domain-haye kam-ahamiyat-tar (audit, mission) biyayand hata agar lexical match-eshan yeksan bashe. `TYPE_ALIASES` map-e case-insensitive/plural baraye query param `types` (masalan `TICKETS`→`TICKET`, `FINANCE`→`TRANSACTION`) ast. `scoreHit` score-e nahayi ro az jam-e `DOMAIN_WEIGHTS[type]` + lexical strength (0-100 bar asas-e exact/prefix/contains rooye primary ya secondary field-ha) mohasebe mikone.

**Tabe va export haye asli:**
`searchQuerySchema` (Zod) — `q` (2-100 char), `limit` (1-50, default 20), `offset` (0-500, default 0), `types` (raw string). `parseSearchTypes(raw)` — comma-separated string ro be `SearchEntityType[]` tبdil mikone, alias-ha ro resolve mikone, `PAYROLL` ro be do type expand mikone; type-e nashenakhte throw `SearchServiceError VALIDATION` mikone. `scoreHit(type, q, primary, secondary?)` — score-e adad-i. `snippet(value, max=120)` — truncate-e amn baraye description. `normalizeScores(hits)` — hame-ye score-ha ro nesbat be max mojood dar array be 0..1 migardune. Class `SearchServiceError` ba `code: FORBIDDEN | UNAUTHORIZED | VALIDATION`.

**Kojaha estefade mishe va che asari dare:**
Tamam-e 10 adapter, `service.ts`, `exact-resolvers.ts`, `route.ts`, va hame-ye component-haye UI (barchasb-e type, group-bandi) az in file import mikonan. Agar `SEARCH_ENTITY_TYPES` ye entry jadid begire, bayad hamzaman `DOMAIN_WEIGHTS`, `TYPE_ALIASES`, adapter-e marboote, `TYPE_PERMISSION` dar `permissions.ts`, va label-e Farsi dar `search-item.tsx`/`search-group.tsx` ham update beshan — vagarna type build error mide ya bedune label/weight mimane.

**Vabastegi ha:**
Faghat `zod`. Hich Prisma ya Auth import nemishavad — in file 100% pure/client-safe ast (ham server ham UI mitunan import konan).

**Noktee mohem:**
`scoreHit` mohasebe-ye lexical dar rooye secondary field-ha faghat "beh-tarin" match-ro negah midare (`Math.max`), na jam — pas chand match-e zaif dar secondary field-ha score-ro ziad nemikonan. In ye tasmim-e amdi baraye jeloogiri az "score inflation" ast.

---

## `lib/services/search/exact-resolvers.ts`

**Kar chie:**
In file masoole peida kardan-e "exact identifier match" ghabl az ranking-e federated ast (comment-e file sarih mige: "Dedicated exact-identifier resolution BEFORE federated ranking"). Baraye har domain yek `resolveExact*` jodagane hast (Transaction, PayrollRun, Employee, Project, Company, User, Ticket, Recruitment, Mission, SiteVisit, Audit) ke ghabl az query, aval permission-e domain-e khodesh (`canSearch*`) check mikone, ba'd faghat agar query shabih-e ID-e vaghei-e an domain bashe (masalan `TRX-` prefix baraye Transaction, ya CUID baraye baghiye) yek `findFirst`/`findUnique` mizane. `isCuid` ba Zod `.cuid()` tashkhis midahad query CUID hast ya na. `normalizeGeneratedNumber` ورودی مثل `trx-123` ro be `TRX-123` normalize mikone. Tabe-ye markazi `resolveExactHits` bar asas-e shekl-e query (`trxLike`, `payLike`, `cuidLike`) tasmim migire kodoom resolver-ha ejra beshan, hameshun ro hamzaman (`Promise.all`) ba per-task try/catch ejra mikone, va natije-haro ba `hitKey` (type:id) dedupe karde, score=1 be hameshun mide.

**Tabe va export haye asli:**
`resolveExactHits(actor, q, types?)` — export-e asli, khorooji `SearchHit[]` ba score=1. `dedupeAgainstExact(hits, exact)` — hit-haye federated ke id-eshun dar exact hast ro hazf mikone (jeloogiri az tekrar dar UI). Do'azdah tabe-ye `resolveExact*` internal (export nemishan) — mesle `resolveExactTransaction`, `resolveExactCompany`, ke joda joda query-ye Prisma-ye khodeshun ro daran.

**Kojaha estefade mishe va che asari dare:**
`service.ts` `resolveExactHits` ro dar kenar-e federated adapters seda mizanad, va `dedupeAgainstExact` baraye pak kardan-e federated hits estefade mikone. Agar in file query-e ID-i-ro ghalat tashkhis bede (masalan CUID-ro momkene shabih-e transactionNumber tashkhis bede), momkene do bar hamun record ro (yek bar exact, yek bar federated) barmigardune — chon dedupe faghat rooye `type:id` kar mikone, na rooye disambiguation-e daghigh-tar.

**Vabastegi ha:**
`prisma` mostaghim baraye 10+ query. `ticketWhereForRole`, `canBypassProjectAssignment`, `listAssignedProjectIds` baraye reuse-e visibility-e domain (na re-implement). Constant-haye label-e Farsi (`TICKET_STATUS_LABELS_FA`, `MISSION_AGENCY_LABELS_FA`, ...) baraye subtitle. `canSearch*` az `permissions.ts`.

**Noktee mohem:**
Comment-e bala-ye tabe sarih mige "Existing identifiers only (no invented formats)" — yani Mission/SiteVisit/Company hich business number-e vaghei nadaran (mesle MIS- ya VIS-), pas faghat CUID barayeshun exact key hast; in tasmim-e amdi az ADR-029 miad, na kambood.

---

## `lib/services/search/permissions.ts`

**Kar chie:**
In file laye-ye ACL-e Global Search ast ke check mikone actor ejaze-ye search kardan-e kodoom entity type-ha ro dare. Do generation az API vojood dare: (1) tabe-haye `canSearch*(role: Role)` sync/deprecated ke faghat rooye legacy `Role` enum kar mikonan va mostaghim be permission-check-haye domain-e khodesh delegate mishan (masalan `canSearchUsers` → `canAccessUserAdmin`); inha hanooz tavassot-e adapter-ha va exact-resolvers estefade mishan chon inha sync hastan va nemikhan RBAC-e async-ro dar har row seda bezanan. (2) `canSearchType(actor, type)` — async, jadid-tar, ke `TYPE_PERMISSION` map ro estefade mikone ta har `SearchEntityType` ro be yek ya chand `PermissionKey` az catalog-e RBAC-e configurable vasl kone (masalan TICKET be se permission-e mokhtalef-e read scope). In tabe dar `registry.ts` baraye tasmim-giri "kodoom adapter-ha in dafe run beshan" estefade mishe — yani gate-e sath-e balaee async ast, ama gate-e dakhel-e har adapter/resolver hanooz sync-e legacy ast.

**Tabe va export haye asli:**
`canSearchTickets`, `canSearchUsers`, `canSearchCompanies`, `canSearchProjects`, `canSearchRecruitment`, `canSearchMissions`, `canSearchSiteVisits`, `canSearchPayroll`, `canSearchFinance`, `canSearchAudit` — hameshun sync, `@deprecated` marked, baraye estefade dar adapters/exact-resolvers. `canSearchType(actor, type)` — async, khorooji boolean, estefade az `hasPermission`/`hasAnyPermission`-e configurable RBAC.

**Kojaha estefade mishe va che asari dare:**
`registry.ts` `canSearchType` ro baraye filter-e adapter-ha seda mizane. Tamam-e 10 adapter va exact-resolvers `canSearch*` (legacy) ro dar avval-e tabe-eshun check mikonan. Agar in do system az ham joda beyoftan (masalan `TYPE_PERMISSION` update beshe vali `canSearchTickets` na), momkene ye adapter dar `registry.ts` filter beshe (async check fail) ama age direct seda zade beshe hanooz true bede — dar amal in mishavad "adapter aslan run nemishavad" chon registry gate-e avvaliye ast.

**Vabastegi ha:**
`hasPermission`/`hasAnyPermission` az `lib/auth/permissions/resolve` (RBAC configurable). `canAccessAuditAdmin`, `canAccessCrmAdmin`, `canAccessFinance`, `canAccessSiteVisits`, `canManageMissions`, `canAccessPayroll`, `canAccessUserAdmin` az domain-haye khodeshun — in file hich ACL-e jadid ekhtera nemikone, faghat reuse mikone (matabegh ba ADR-029 bakhsh-e "ACL boundaries").

**Noktee mohem:**
Do-generation-e API-e in file amdi hastesh dar transition, na accident: legacy sync functions baraye per-row check-e sari' dar Prisma-heavy adapter-ha lazem-an (async dar loop-e sangin dardsar dare), va `canSearchType` async baraye alignment ba RBAC-e configurable-e jadid-tar dar sath-e orchestration. Har do bayad hamzaman doros bemounan.
