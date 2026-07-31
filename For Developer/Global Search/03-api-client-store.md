# Global Search — API, page, client store (ghesmat 3)

In file-ha route-e API, safheye full-page-e search, va zakhire-sazi-ye client-side (recent/pinned) ro shamel mishavand. Label-ha kamelan Finglish-an.

## `app/api/search/route.ts`

**Kar chie:**
In file route handler-e `GET /api/search` ast — tanha darvaze-ye HTTP baraye Global Search. Aval `getCurrentUser()` seda zade mishe; agar null bashe, 401 ba payload-e Farsi (`{ error: "UNAUTHORIZED", message: "لطفاً دوباره وارد شوید." }`) barmigarde va header-e `Cache-Control: private, no-store` set mishe (chon natije-ye search kamelan per-user va sensitiv ast, hich CDN/browser cache nabayad negahesh dare). Ba'd `URL(request.url).searchParams.entries()` be object tabdil mishe va mostaghim be `globalSearch(actor, filters)` dade mishe — hich validation-e ejtemai dar khod-e route nist, kolan be service delegate mishe. Age `SearchServiceError` throw beshe, code-esh (`FORBIDDEN`→403, baghiye→400) be status HTTP map mishe ba payload-e Farsi-e monaseb. Har error-e digar (masalan Prisma crash) 500 generic bede va console.error mishe.

**Tabe va export haye asli:**
`GET(request: Request)` — tanha export, Next.js Route Handler convention.

**Kojaha estefade mishe va che asari dare:**
`components/search/search-dialog.tsx` in route-ro mostaghim ba `fetch` (client-side, debounce 250ms) seda mizane. `app/(app)/search/page.tsx` in route-ro server-side (RSC) ba forward-e cookie header seda mizane (chon nemitune mostaghim Prisma bezane az yek "page" ke server component ast — dar ei-hal internal-fetch alegoo estefade shode). Agar in route auth-check-ro bardare, hich jaee-e digar-i jayegozin nadare — `globalSearch` khodesh actor-ro nemisanje, faghat migire.

**Vabastegi ha:**
`getCurrentUser` az `lib/auth/session` (cached, freshness-checked). `globalSearch` az `../service`. `SearchServiceError` az `../dto`.

**Noktee mohem:**
`actor: { id: user.id, role: user.role }` — faghat do field az `ActiveSessionUser` pass mishe be Global Search, na tamam-e object. Agar RBAC-e jadid-tar niaz be `appRoleId` dashte bashe (ke `canSearchType` dar amal darad chon `PermissionActor` ro migire), in shape hamchenan kar mikone chon TypeScript structural typing ejaze mide field-haye ezafe nadashte bashad — vali agar `appRoleId` lazem beshe va inja pass nashe, resolve-e configurable RBAC mitune natije-ye ghalat bede.

---

## `app/(app)/search/page.tsx`

**Kar chie:**
In file safheye full-page-e Global Search (`/search`) ast — nesbat be `search-dialog.tsx` (modal-e sari') in yeki baraye "didan-e hameye natayej" ba pagination-e vaghei tarahi shode. `requireAuth()` avval seda zade mishe (throw agar login nabashad). `searchViaApi` yek internal HTTP fetch be `/api/search` misazad — chon in ye Server Component ast, mostaghim `globalSearch`-ro seda nemizane, balke az khodesh HTTP request misaze ba host/protocol-e resolve-shode az header-haye forwarded (`x-forwarded-host`, `x-forwarded-proto`) va cookie-ye forward-shode baraye hefz-e session dar in internal call. Age `page > totalPages` (masalan user URL-ro dast-kari karde), `redirect` be akharin safheye motabar anjam mishe. Se halat-e Alert vojood dare: query-ye 1-harfi (kootah), query-ye >100 harf (toolani), ya fail-e fetch (natije null).

**Tabe va export haye asli:**
`SearchPage({ searchParams })` — default export, async Server Component, `searchParams` Promise (Next.js App Router convention-e jadid).

**Kojaha estefade mishe va che asari dare:**
Link-e "مشاهده همه نتایج" dar `search-dialog.tsx` be hamin safhe (`/search?q=...`) miravad. Form-e khod-e safhe (`action="/search" method="get"`) ba submit-e mo'mooli (na JS) safheye jadid ba query jadid load mikone — progressive enhancement, bedune JS ham kar mikone.

**Vabastegi ha:**
`requireAuth` az `lib/auth/session`. `SearchResponse` type az `lib/services/search/dto`. Component-haye `SearchInput`, `SearchPagination`, `SearchResults`. `headers()` az `next/headers` baraye khandan-e host/proto/cookie.

**Noktee mohem:**
In safhe be jaye seda zadan-e mostaghim-e `globalSearch` service function, az internal-fetch-e HTTP estefade mikone (na direct function call) — in tekrar-e ye pattern-e mojood dar kol-e app (masalan RSC-hayi ke be API khodeshun fetch mizanan baraye ye-ja negah dashtan-e authorization/validation logic dar route handler, na dobare-navisi dar page).

---

## `app/(app)/search/loading.tsx`

**Kar chie:**
In file Next.js `loading.tsx` convention ast baraye route-e `/search` — hangam-e ke `page.tsx` (async Server Component) dar hal-e fetch/render ast, in skeleton-e static namayesh dade mishavad (Next.js khodkar in-ro wire mikone via React Suspense boundary-e implicit-e App Router). Skeleton shamel yek header-e placeholder, yek input-box-e placeholder, va 6 ta radif-e natije-ye placeholder ast ke ba `animate-pulse` animate mishavand. `role="status"` va `aria-live="polite"` va `aria-busy="true"` baraye screen-reader-ha ezafe shode, va yek `sr-only` span ba matn-e "در حال بارگذاری جستجو…" baraye accessibility. `motion-reduce:animate-none` animation-ro baraye user-hayi ke reduced-motion khastan ghatgh mikone.

**Tabe va export haye asli:**
`SearchLoading()` — default export, component-e static bedune props.

**Kojaha estefade mishe va che asari dare:**
Next.js App Router khodkar in-ro baraye `/search` route nesbat mide — hich import-e dasti dar `page.tsx` lazem nist. Agar in file hazf beshe, Next.js faghat blank/no-skeleton nashun mide ta `page.tsx` render beshe (bedune fallback UI).

**Vabastegi ha:**
Hich import-e khareji nadare — kamelan static/presentational, faghat Tailwind class-ha.

**Noktee mohem:**
Shomare-ye radif-haye skeleton (6) sabet ast va rabti be `PAGE_SIZE` (10) dar `page.tsx` nadare — in faghat ye tahmin-e visual ast, na sync-shode ba data-ye vaghei.

---

## `lib/search/client-store.ts`

**Kar chie:**
In file zakhire-sazi-ye client-only (`localStorage`) baraye tarikhche-ye search — "recent" (akharin bazdid-shodeha, max 8) va "pinned" (sanjagh-shodeha, max 12) — ro modiriyat mikone. Hich chizi be server ersal nemishavad; hame chi 100% local be browser-e karbar ast. `readStorage`/`writeStorage` internal helper-ha JSON parse/stringify ba try/catch hastan (quota exceeded ya private-mode failure ro khamoosh nadide migirand). `isStoredSearchHit` type-guard baraye validate kardan-e shakl-e data-ye khonde-shode az localStorage (dar barabar-e corrupt/manual-edited storage moghavem). `recordRecentHit` item-e jadid ro be avval-e list ezafe mikone, tekrari-haro (bar asas `hitKey`) hazf mikone, va be `SEARCH_RECENT_MAX` (8) mahdood mikone. `togglePinnedHit` agar item ghablan pin bood, hazfesh mikone; dar gheyr in soorat ezafe mikone va be `SEARCH_PINNED_MAX` (12) mahdood mikone.

**Tabe va export haye asli:**
`hitKey(hit)` — `${type}:${id}` composite key. `readRecentHits()`/`readPinnedHits()` — khandan az localStorage. `toSearchHit(storedHit)` — StoredSearchHit ro be SearchHit tabdil mikone (score=0 chon in tarikhche ast, na natije-ye ranked). `recordRecentHit(hit)` — ezafe/dedupe/trim, barmigardune list-e jadid. `togglePinnedHit(hit)` — toggle, barmigardune `{ pinned, recent }`. `isPinnedHit(hit)` — check-e sari'.

**Kojaha estefade mishe va che asari dare:**
`hooks/use-search-history.ts` tamam-e in tabe-haro wrap mikone dar React state + `storage` event listener. Agar key-haye localStorage (`kadoos:search:recent`, `kadoos:search:pinned`) taghir konan, bayad hamzaman dar `use-search-history.ts` (event listener) ham update beshe — vagarna tab-haye digar-e mrorogar sync nemishavand.

**Vabastegi ha:**
`SearchEntityType`/`SearchHit` type-ha az `lib/services/search/dto`. Hich runtime dependency-e digar — pure browser API (`window.localStorage`).

**Noktee mohem:**
`typeof window === "undefined"` check dar `readStorage`/`writeStorage` in file-ro SSR-safe mikone (barmigardune `[]` bedune crash dar server) — vali in module dar amal faghat az client component-ha (`"use client"`) import mishe, pas in check biштар defense-in-depth ast ta rely-e vaghei.

---

## `hooks/use-search-history.ts`

**Kar chie:**
In file React hook-i ast ke `lib/search/client-store.ts` ro be state-e React vasl mikone va cross-tab sync ezafe mikone. `readState()` har do list (pinned, recent) ro az localStorage mikhoone va be `SearchHit[]` tabdil mikone. `useEffect` avvaliye `refresh()` seda mizane (baraye hydration-e dorost ba'd az mount, chon `useState(readState)` dar SSR mumkene mismatch bede). Yek listener-e `window.addEventListener("storage", ...)` gooosh mide be taghirat-e localStorage az tab-haye digar-e mrorogar (faghat vaghti key-e taghir-karde `kadoos:search:recent` ya `kadoos:search:pinned` bashad) va `refresh()` ro seda mizane. `rememberHit` va `togglePin` wrapper hastan ke tabe-ye khodeshun-ro seda mizanan va ba'desh state-ro refresh mikonan (chon `client-store.ts` khodesh state-e React nadare, faghat localStorage).

**Tabe va export haye asli:**
`useSearchHistory()` — khorooji `{ pinned, recent, rememberHit, togglePin, refresh }`. `pinned`/`recent` — array-haye `SearchHit`. `rememberHit(hit)` — sabt-e bazdid-e jadid. `togglePin(hit)` — sanjagh/hazf-e sanjagh. `refresh()` — dasti reload az localStorage.

**Kojaha estefade mishe va che asari dare:**
`components/search/search-dialog.tsx` tanha caller ast — `pinned`/`recent`-ro baraye namayesh-e "قبل از تایپ" (halat-e khali) estefade mikone, `rememberHit` ro hangam-e navigate-e be ye hit seda mizane, va `togglePin` ro be `SearchResults` pass mikone.

**Vabastegi ha:**
`lib/search/client-store.ts` baraye tamam-e read/write logic. `SearchHit` type az `lib/services/search/dto`. `useState`/`useEffect`/`useCallback` az React.

**Noktee mohem:**
`storage` event-e browser faghat vaghti taghir az yek tab-e **digar** biad fire mishavad (hamun tab-i ke write karde, khodesh event nemigire) — pas sync-e "hamun tab" mostaghim tavassot-e `refresh()` dakhel-e `rememberHit`/`togglePin` anjam mishavad, na tavassot-e in listener.
