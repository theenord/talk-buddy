# Talk Buddy

See [AGENTS.md](AGENTS.md) for the full agent guide. The non-negotiables:

- **Next.js 15 + webpack, pinned.** Never upgrade to Next 16 or enable
  Turbopack — that combination breaks Vercel deploys with sitewide 404s.
- **Free forever** (ARASAAC pictograms are CC BY-NC-SA / non-commercial):
  no ads, payments, accounts, or telemetry; keep the ARASAAC footer credit.
- **Calm UI** for autistic kids: soft pastels, no flashing/popups/spinners,
  respect `prefers-reduced-motion`, touch targets ≥ 110px.
- All vocabulary lives in `lib/vocabulary.ts`; settings schema is versioned
  in `lib/settings.ts`; bump `VERSION` in `public/sw.js` when cached assets
  change.
- Verify with `npm run build && npm start` before declaring work done.
