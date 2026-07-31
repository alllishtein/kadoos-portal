# Footer redesign — Title Block (Direction A) · 2026-07-31

Structural redesign of shared `WebsiteFooter` (not a palette tweak on the old 4-band stack).

## Layout

1. **Title-block masthead** (`website-footer-title-block`) — **home (`/`) only**. Tall blueprint-deep field with **48px high-contrast grid**, dashed drawing-sheet frame, corner mono stamp `// FOOTER · KDS-PUBLIC`.
   - **Focal:** display-scale conversion headline + description.
   - **CTAs:** primary signal + secondary (consultation); contact demoted to text link under buttons.
   - **Newsletter:** end-column “revision block” (`// REV · NEWSLETTER`) with `WebsiteNewsletterForm` `surface="dark"`.
2. **Index dock** — all marketing pages. Asymmetric brand + numbered link columns (`01` / `02` / `03`) with start-edge hairlines; legal bar merges copyright + `KDS-PUBLIC` stamp + search/login. On non-home routes the dock carries a `border-t-signal` top edge (no masthead).

`WebsiteReveal` wraps the masthead only; grid drift uses `website-footer-title-block-animated` and is disabled under `prefers-reduced-motion`. Path gate: `usePathname() === "/"`.

## Content

CTA labels/hrefs and newsletter unchanged where shown. Link columns + legal text unchanged. Shared via `WebsiteShell`.

## Files

- `components/website/website-footer.tsx` (client — path-gated conversion)
- `app/globals.css` (`.website-footer-title-block*`)
- Dev docs: `For Developer/Website CMS/11c-public-components-c.md`, `11d-public-components-d.md`
