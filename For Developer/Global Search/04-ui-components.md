# Global Search — UI components (ghesmat 4)

Component-haye modal-e command-palette (⌘/Ctrl+K) va namayesh-e natayej. Label-ha kamelan Finglish-an.

## `components/search/search-palette.tsx`

**Kar chie:**
In component trigger-e Global Search dar header-e app ast — yek dokme-ye kootah ba icon-e loupe va shortcut-hint (`⌘/Ctrl K`) ke click-esh dialog-e search-ro baz mikone. `SearchDialog` (component-e sangin-tar ba tamam-e logic-e fetch/keyboard) az tarigh-e `next/dynamic` ba `{ ssr: false }` lazy-load mishavad — yani code-e SearchDialog aslan dar bundle-e avvaliye-ye safhe nist, faghat vaghti karbar aval bar dialog-ro baz mikone (ya key press mizane) load mishavad. State-e `dialogReady` in-ro control mikone: ta vaghti-ke karbar dar aval yek bar click ya `⌘K` nazade, `SearchDialog` aslan mount nemishavad (na faghat "makhfi" bashad — vaghean dar DOM nist). Global keydown listener rooye `window` gooosh mide be `Cmd/Ctrl+K` (case-insensitive rooye `event.key`) va `open`-ro toggle mikone, hamzaman `dialogReady`-ro true mikone.

**Tabe va export haye asli:**
`SearchPalette()` — tanha export, default-less named export. Hich prop nemigire.

**Kojaha estefade mishe va che asari dare:**
`components/layout/app-header.tsx` in-ro mostaghim dar header-e global mount mikone — pas rooye tamam-e safhat-e app (be joz login/public) dar dastres ast. Agar in shortcut ba shortcut-e digar-e app (masalan browser-e khodesh, ya extension) tadakhol dashte bashad, `event.preventDefault()` migire jeloye default-e browser-ro (mesle bookmark-e Chrome rooye Cmd+K dar Safari/Firefox mumkene tadakhol dashte bashad).

**Vabastegi ha:**
`next/dynamic` baraye lazy-load. `./search-dialog` (dynamic import). `./keyboard-shortcuts` baraye namayesh-e hint-e compact.

**Noktee mohem:**
Lazy-load-e `SearchDialog` ba `dialogReady` state (na faghat `dynamic()` khodesh) yek layer-e ezafe-ye "prevent early mount" ast — chon `dynamic()` be tanhaei faghat code-splitting mikone, ama agar component render beshavad (hata dar halat-e `open=false`), Next.js hanooz chunk-ro fetch mikone. In do-la-yeh (dialogReady + open) mizan-e "cold start"-e avvaliye-ye safhe-ro kam mikone.

---

## `components/search/search-dialog.tsx`

**Kar chie:**
In component modal-e asli-ye command-palette ast — sangin-tarin file-e UI-e in module. State-haye moteadedi darad: `query` (text-e voroodi), `response` (SearchResponse az API), `loading`, `failed`, `selectedIndex` (baraye keyboard navigation). Vaghti karbar bishtar az 2 harf mizane (`isSearching`), yek `useEffect` ba debounce-e 250ms fetch be `/api/search` anjam midahad; `requestSequence` ref jeloye "race condition"-e natayej-e ghadimi-tar-ro migire (agar chand request hamzaman bere, faghat akharin sequence-e natije-ro applies mikone). `requestSearch` (module-level, biroon az component) yek `Map`-e `pendingRequests` dare ta agar hamun URL dobare khaste beshavad ghabl az resolve-shodan-e ghabli, promise-e mojood reuse beshavad (dedupe-e request-haye hamzaman-e hamsan). Keyboard handling kamel ast: `Escape` (bastan), `ArrowUp/Down` (harekat-e circular dar `orderedHits`), `Enter` (baz kardan-e entekhab-shode). `orderedHits` ya natije-ye search-e group-bandi-shode ast (vaghti dar hale search) ya `[...pinned, ...recentWithoutPinned]` (vaghti query khali/kootah ast).

**Tabe va export haye asli:**
`SearchDialog({ open, onClose })` — tanha export, `"use client"` component. `open` boolean control-shode az parent (`SearchPalette`), `onClose` callback.

**Kojaha estefade mishe va che asari dare:**
Faghat `search-palette.tsx` in-ro (dynamic) render mikone. Vaghti karbar ye hit-ro entekhab mikone (`navigateToHit`), `rememberHit` (az `useSearchHistory`) seda zade mishavad, dialog baste mishe, va `router.push(hit.href)` navigate mikone.

**Vabastegi ha:**
`useSearchHistory` az `hooks/use-search-history`. `hitKey` az `lib/search/client-store`. `SearchHit`/`SearchResponse` az `lib/services/search/dto`. `KeyboardShortcuts`, `SearchInput`, `orderedSearchResults`+`SearchResults` az component-haye khahari.

**Noktee mohem:**
`document.body.style.overflow = "hidden"` hangam-e `open` set mishavad va dar cleanup restore mishavad — in yek pattern-e mo'mooli-e modal ast baraye jeloogiri az scroll-e background, ama chon `previousOverflow` dar closure capture mishavad ba har run-e effect, agar chand modal hamzaman in pattern-ro estefade konan mumkene ba ham tadakhol konan (in module tanha yek modal dare, pas mored-e ejrayi nist felan).

---

## `components/search/search-input.tsx`

**Kar chie:**
In component input-e motmarkez-e text-e search ast, ba `forwardRef` baraye ejaze-ye parent (SearchDialog) ke `inputRef.current?.focus()` seda bezanad. Yek icon-e loupe-ye SVG dar samt-e "start" (RTL-aware, na "left" sabet) qarar migirad. Do halat-e control dare: `value`/`onChange` (controlled, baraye dialog) ya `defaultValue` (uncontrolled, baraye form-e safheye `/search`). `autoComplete="off"` va `spellCheck={false}` chon in ye search-box ast na form-e mo'mooli, browser autocomplete/spell-check faydei nadare va distracting ast. `aria-labelledby` ejaze mide dialog title-e khodesh-ro be onvan-e label-e in input mo'arefi kone (bedune `<label>` visible-e ezafe).

**Tabe va export haye asli:**
`SearchInput` — `forwardRef<HTMLInputElement, SearchInputProps>`, export-e vahed.

**Kojaha estefade mishe va che asari dare:**
`search-dialog.tsx` (controlled, ba `value`/`onChange`) va `app/(app)/search/page.tsx` (uncontrolled, `defaultValue` dar dakhel-e `<form>`) har do in-ro estefade mikonan — hamin ye component dar do context-e motafavet (JS-driven vs form-submit) kar mikone.

**Vabastegi ha:**
`cn` az `lib/utils/cn` baraye class merging. Hich state-e dakheli nadare — fully controlled/uncontrolled az biroon.

**Noktee mohem:**
`type="search"` (na `type="text"`) estefade shode — in be browser-ha (khosoosan mobile) ejaze mide keyboard-e monaseb (dokme-ye "جستجو" be jaye "Enter" mo'mooli) neshan bedahand, va dar Safari native "×" clear button ezafe mikone.

---

## `components/search/search-results.tsx`

**Kar chie:**
In file "orchestrator"-e namayesh-e natayej ast — se halat-e mokhtalef ro handle mikone: (1) `loading` — matn-e "در حال جستجو…"; (2) query khali/kootah (<2 harf) — agar pinned/recent vojood dashte bashad neshanshun mide, dar gheyr in soorat matn-e rahnama; (3) query-ye vaghei — agar `hits.length === 0` matn-e "نتیجه‌ای پیدا نشد"، dar gheyr in soorat group-bandi-shode neshan mide. `groupSearchResults(hits)` (export-e mostaghel) hit-haro be do dastaye "تطابق دقیق" (score===1) va federated (baghiye, group-shode bar asas `SEARCH_RESULT_GROUPS` — 9 group-e sabet mesle کاربران/شرکت‌ها/تیکت‌ها/عملیات/حقوق و دستمزد) taghsim mikone. `orderedSearchResults` hamun group-bandi-ro flatten mikone baraye estefade dar keyboard-navigation (index-e payvaste bayad motabegh ba tartib-e visual bashad).

**Tabe va export haye asli:**
`SEARCH_RESULT_GROUPS` — array-e sabet-e 9 group ba label-e Farsi va list-e type-ha (masalan group "عملیات" = MISSION + SITE_VISIT, group "حقوق و دستمزد" = EMPLOYEE + PAYROLL_RUN). `groupSearchResults(hits)` — taghsim-bandi. `orderedSearchResults(hits)` — flatten-e group-bandi-shode (baraye SearchDialog keyboard nav). `SearchResults({...})` — component-e asli, khorooji JSX.

**Kojaha estefade mishe va che asari dare:**
`app/(app)/search/page.tsx` (bedune `onSelect`/interactivity, faghat namayesh) va `search-dialog.tsx` (kamel ba `selectedIndex`, `onSelect`, `onOpen`, pin toggling) har do in-ro render mikonan. `search-dialog.tsx` mostaghim `orderedSearchResults` ro barayeh mohasebe-ye `orderedHits`-e khodesh (keyboard nav) import mikone — pas do bar group-bandi anjam mishavad (yek bar dar `orderedSearchResults` baraye index, yek bar dakhel-e `SearchResults` baraye render).

**Vabastegi ha:**
`SearchEntityType`/`SearchHit` az `lib/services/search/dto`. `SearchGroup` component-e khahar.

**Noktee mohem:**
`startIndex` mohasebe mishavad faghat vaghti `onSelect` dade shode bashad (yani halat-e interactive-e dialog) — dar halat-e static (safheye `/search`), `startIndex`/`selectedIndex` undefined migozarad va `SearchGroup` khodesh `role="option"`/`aria-selected` ro render nemikone (chon index null ast) — behine baraye SEO/non-JS rendering.

---

## `components/search/search-group.tsx`

**Kar chie:**
In component yek group-e single (masalan "کاربران" ya "تطابق دقیق") ro be onvan-e `<section>` ba `aria-label` va yek heading-e comment-style (`// {label}`) render mikone. Age `hits.length === 0`, `null` barmigardune (hich chizi render nemikone — SearchResults ghablan group-haye khali-ro filter karde, pas in defensive check ast). Har hit be `SearchItem` pass mishavad ba `index` (agar `startIndex` dade shode, `startIndex + localIndex` — global index dar kol-e list; agar nashode, undefined).

**Tabe va export haye asli:**
`SearchGroup({...})` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`SearchResults` in-ro baraye har group-e mahasebe-shode render mikone. `pinnedKeys`/`onTogglePin` az `SearchResults` mostaghim be `SearchItem` forward mishavand (SearchGroup faghat pass-through ast, hich logic-e khodesh nadare).

**Vabastegi ha:**
`SearchHit` type az `lib/services/search/dto`. `SearchItem` component-e khahar.

**Noktee mohem:**
Heading-e `{"// "}{label}` sabk-e "blueprint/comment" ast (motabegh ba design-e portal) — in ye convention-e visual ast, na comment-e vaghei dar code; matn-e vaghei-e user-facing hamun `label` (Farsi) ast.

---

## `components/search/search-item.tsx`

**Kar chie:**
In component yek radif-e vahed-e natije ro render mikone — badge-e type (Farsi, mesle "کاربر"، "تیکت")، title، subtitle، description, va (age `onTogglePin` dade shode) dokme-ye pin/unpin (★/☆). Kolle radif yek `<Link href={hit.href}>` ast, vali agar `onOpen` callback dade shode bashad (halat-e dialog), `onClick` default-navigation-ro `preventDefault` mikone va be jaash `onOpen(hit)` seda mizane — in yani dar dialog, click ba `router.push` dastkari-shode navigate mishavad (baraye ejaze dadan be `rememberHit`+`onClose` ghabl az navigate), dar-hali-ke dar safheye static (`/search`), `onOpen` nadadeshode va Link mo'mooli-e Next.js kar mikone. Dokme-ye pin `event.preventDefault()` + `event.stopPropagation()` mizane ta click-e roosh baes-e navigate nashavad.

**Tabe va export haye asli:**
`SearchItem({...})` — tanha export. `ENTITY_LABELS_FA` — map-e local (na az `dto.ts` import shode) baraye label-e Farsi-e har 11 `SearchEntityType`.

**Kojaha estefade mishe va che asari dare:**
`SearchGroup` in-ro baraye har hit render mikone. `data-search-index={index}` attribute-e DOM ast ke `search-dialog.tsx` az tarigh-e `document.querySelector` estefade mikone baraye `scrollIntoView` hangam-e keyboard navigation — in yek coupling-e implicit (DOM query-based, na ref-based) beyne do component ast.

**Vabastegi ha:**
`SearchEntityType`/`SearchHit` az `lib/services/search/dto`. `cn` az `lib/utils/cn`.

**Noktee mohem:**
`ENTITY_LABELS_FA` in-ja duplicate-e mostaghel az label-haye mosabeh dar `search-group.tsx` (`SEARCH_RESULT_GROUPS[].label`) ast — yeki label-e "har type-e tak" (masalan "کاربر" mofrad), digari label-e "group" (masalan "کاربران" jam) ast, pas duplicate nist balke semantically motafavet, ama agar type-e jadid ezafe beshavad bayad dar HAR DO ja (in file va `search-group.tsx`) label ezafe beshavad.

---

## `components/search/search-pagination.tsx`

**Kar chie:**
In component navigation-e safhe-bandi baraye safheye full-page-e `/search` ast (dar dialog estefade nemishavad chon dialog max 20 hit mikhad, na pagination). `pageHref` yek `URLSearchParams` az `searchParams`-e mojood (hame ghair az `page`) misaze, ba'd `page` ro faghat agar >1 bashad ezafe mikone (URL-e tamiz baraye safheye 1, bedune `?page=1` ezafi). Agar `total <= pageSize && page <= 1`, kolan `null` barmigardune (hich pagination lazem nist). `safePage` (`Math.min(page, totalPages)`) az render-e out-of-range jelogiri mikone (agarche `page.tsx` khodesh ghablan redirect mikone agar page-e out-of-range bashad, in defensive layer-e dovom ast).

**Tabe va export haye asli:**
`SearchPagination({ total, page, pageSize, searchParams })` — tanha export.

**Kojaha estefade mishe va che asari dare:**
Faghat `app/(app)/search/page.tsx` in-ro render mikone, ba `searchParams` (hamun object-e raw-e URL params-e safhe) pass dade mishavad ta `pageHref` betune hame filter-e mojood (masalan `types`) ro dar link-haye "قبلی"/"بعدی" hefz kone.

**Vabastegi ha:**
`next/link` faghat — hich state ya import-e domain-e digar.

**Noktee mohem:**
`from`/`to` (masalan "۱–۱۰ از ۲۵") mohasebe mishavad bar asas `safePage` na `page`-e khaam — agar `page` az `page.tsx` hamishe motabegh-e `safePage` bashad (chon page.tsx khodesh clamp/redirect mikone), in do hamishe motabegh hastan, ama in component mostaghelan defensive tarahi shode.

---

## `components/search/keyboard-shortcuts.tsx`

**Kar chie:**
In component hint-haye keyboard-ro namayesh midahad — do halat: `compact` (faghat `⌘/Ctrl` + `K`, baraye dokme-ye trigger dar header) ya kamel (`↑↓` پیمایش، `Enter` باز کردن، `Esc` بستن، baraye footer-e dialog). `Key` yek helper-e local (`<kbd>` styled) ast baraye namayesh-e visual-e sabk-e keyboard-key. `dir="ltr"` rooye halat-e compact set shode chon `⌘/Ctrl K` bayad hamishe be tartib-e Latin (chap-be-rast) namayesh dade shavad, sarfnazar az RTL-e kol-e safhe.

**Tabe va export haye asli:**
`KeyboardShortcuts({ compact? })` — tanha export.

**Kojaha estefade mishe va che asari dare:**
`search-palette.tsx` (`compact={true}`) va `search-dialog.tsx` (compact default false, footer-e kamel) har do in-ro estefade mikonan.

**Vabastegi ha:**
Hich import-e khareji — kamelan presentational, faghat Tailwind class-ha.

**Noktee mohem:**
In component faghat "namayesh" mide, hich `onKeyDown` ya event listener-e vaghei nadare — logic-e vaghei-e keyboard (Escape/ArrowUp/ArrowDown/Enter) dar `search-dialog.tsx` (`handleKeyDown`) va `search-palette.tsx` (global listener baraye ⌘K) jodagane pياده shode. Agar shortcut-e vaghei taghir kone (masalan Enter be Tab avaz beshe), in file-ro faramoosh nakonid update konid — sync-e automatic nist.
