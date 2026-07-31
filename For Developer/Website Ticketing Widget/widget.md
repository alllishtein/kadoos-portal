# Website Ticketing Widget — mostanadat kamel

## `components/website/website-support-widget.tsx`

**Kar chie:**
In file yek client component floating baraye sabt ticket az marketing site (ADR-041) hastesh. Launcher CSS-3D dar goshe paeen-rast; ba click panel dialog baz mishe. Flow phase-ha: agar `initialUser` az shell umade bashe (user ghablan login), mostaghim phase `ask`; dar gheyr `otp_mobile` → darkhast OTP be `/api/auth/otp/request` → `otp_verify` ba code 6 raghami be `/api/auth/otp/verify` (session cookie) → `ask` (nam + soal) → PATCH `/api/profile` ba name kamel → POST `/api/tickets` ba `source: "SUPPORT"`, `departmentSlug: "general"`, subject az soal (max 80 char ba ellipsis) → phase `done` ba neshan dadan ticket id. Escape panel ra mibandad va focus ra be launcher barmigardoonad. Open az phase done, form ra reset mikonad. Error code-haye Auth/Tickets/Profile ba map Farsi. Resend OTP az haman request API. Accessibility: role=dialog, aria-modal, labelledby, focus close button on open.

**Tabe va export haye asli:**
Type `WebsiteSupportWidgetUser` — `{ name, mobile }` baraye prefillsigned-in.
`WebsiteSupportWidget({ initialUser })` — UI + state machine. Success ticket: phase done + ticketId. Fail OTP/profile/ticket: serverError Alert, phase mimonad. Helpers dakheli: `mapError`, `splitName` (name → first/last), `subjectFromQuestion`, `requestOtp`, handlers form.
Export digar runtime nist.

**Kojaha estefade mishe va che asari dare:**
`components/website/website-shell.tsx` in component ra mount mikonad va `initialUser` az `getCurrentUser` midahad (name/mobile). Agar shell hengam maintenance widget ra render nakonad, marketing support nakhahad dasht. Agar `/api/tickets` digar source SUPPORT ya department general ra ghabul nakonad, submit ticket fail mishavad va user dar phase ask gir mikonad. Agar OTP verify credentials cookie set nakonad, PATCH profile 401/UNAUTHORIZED midahad. Style launcher dar `app/globals.css` (class-haye `support-widget-*`) — hazf CSS launcher ra kharab mikonad ama logic mimonad.

**Vabastegi ha:**
`WebsiteButton` baraye CTA-haye panel. `cn` baraye class merge. `normalizeMobile` / `isValidIranMobile` baraye shomare Iran. Fetch be Auth OTP, Profile PATCH, Tickets POST — chera in se: identity → name sync → ticket create ba session.

**Noktee mohem:**
OTP verify inja `credentials: "include"` sarih nadarad (bar khalaf login-form) — dar browser same-origin default include ast baraye same-site; agar ever cross-origin shavad break mishavad. Phase ask ghabl az ticket hatman profile name ra PATCH mikonad — agar name validation profile sakht-tar az UI (min 2+2) bashe, error map mishavad. `source: "SUPPORT"` bayad ba enum TicketSource dar backend yeki bashe. Widget pointer-events-none rooye wrapper, panel/launcher pointer-events-auto — ta page scroll band nayayad.
