# Talk Buddy — agent guide

## Hard constraints (do not "fix" these)

- **Next.js 15.x only, webpack only.** `next` is exact-pinned in
  package.json. Do NOT upgrade to Next 16 and do NOT enable Turbopack
  (no `--turbopack` flags, no `turbopack` key in next.config.ts):
  Next 16 + Turbopack breaks this project's Vercel deploys with sitewide
  404s. `next dev` / `next build` with default webpack is correct.
- **Free forever.** ARASAAC pictograms are CC BY-NC-SA (non-commercial).
  Never add ads, payments, accounts, or telemetry, and keep the ARASAAC
  credit line visible in the UI footer.
- **Calm UI.** No flashing, parallax, popups, spinners, autoplay sound, or
  saturated colors. Respect `prefers-reduced-motion`. This is an app for
  autistic children — restraint is a feature.

## Architecture

- `lib/vocabulary.ts` — every button (words, categories, sidebar) in one
  typed file. Color = Modified Fitzgerald Key. Words duplicated across
  screens must keep the same grid index (motor planning) — comments mark
  these.
- `lib/settings.ts` — versioned localStorage schema (overrides, custom
  buttons, voice). Bump/migrate in `migrate()`, never break old blobs.
- `lib/speech.ts` — Web Speech API wrapper (cancel-before-speak, preferred
  voice ranking, boundary events for chip highlighting).
- `components/TalkBuddyApp.tsx` — client-side orchestrator; everything else
  under `components/` is presentational.
- `public/sw.js` — hand-written service worker. Bump `VERSION` when cached
  assets change. `public/manifest.json` = PWA manifest.
- `scripts/fetch-pictograms.mjs` — downloads ARASAAC pictograms to
  `public/pictograms/` using hand-verified pinned ids (the ARASAAC search
  endpoint ranks badly — id #39109 is its junk no-match fallback; don't
  trust first results blindly). `scripts/generate-icons.mjs` renders PWA
  icons from the logo SVG via sharp.

## Conventions

- TypeScript strict; Tailwind v4 (`@theme` tokens in `app/globals.css`).
- Plain `<img>` for pictograms is intentional (offline-first, local PNGs);
  the ESLint rule is disabled deliberately.
- Touch targets ≥ 110px; every interactive element needs an aria-label.
- Verify with `npm run build && npm start` before declaring work done.
