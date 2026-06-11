# Talk Buddy 🗨️

A free, kid-friendly **AAC (Augmentative and Alternative Communication) web
app** for young children (3–8) with autism. Big picture buttons speak out
loud; words collect in a sentence strip so a child can build *"I + want +
juice"* and hear the whole sentence. Installs to a tablet home screen as a
fullscreen PWA and works completely offline.

## Quick start

```bash
npm run setup   # install deps + download ARASAAC pictograms + generate icons
npm run dev     # http://localhost:3000
```

(`public/pictograms/` and `public/icons/` are committed, so plain
`npm install && npm run dev` works too. `npm run pictograms` only re-downloads
missing images; add `--force` to refresh everything.)

## Production build

```bash
npm run build && npm start
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. [vercel.com/new](https://vercel.com/new) → import the repo → **Deploy**
   (defaults are correct; the Hobby plan is fine).

> ⚠️ This project is pinned to **Next.js 15 with webpack** on purpose.
> Do not upgrade to Next 16 or enable Turbopack — see `AGENTS.md`.

## The app

- **Sentence strip** (top) — tapped words collect here as chips. Tap the
  strip or ▶ to speak the sentence; chips highlight word-by-word as they are
  spoken. ⌫ removes the last word, 🗑 clears.
- **Quick sidebar** (left, never moves) — YES / NO / HELP / Oops (speaks
  "I made a mistake" and removes the last word) / Look! (gentle chime +
  "Look at me please").
- **Category tabs** (bottom) — Home (20 core words), Feelings, Food, Play,
  People, Places, Body & Help, Social.
- **Color coding** — Modified Fitzgerald Key in soft pastels: pronouns
  yellow, verbs green, nouns orange, describing words blue, social pink,
  negation/urgent red, questions purple.
- **Motor planning** — a word that appears on two screens keeps the same
  grid position on both, so the layout can be learned by muscle memory.

## Grown-Ups mode

Hold the gear (top right) for **3 seconds**:

- **Grid size** — Beginner (8 essential buttons per screen), Standard,
  Advanced (smaller buttons + extra core words).
- **Edit buttons** — rename, change the spoken phrase, hide, swap pictures,
  add new buttons from the pictogram library **or a real photo** (stored
  locally as base64 — photos of mom/dad/home are gold).
- **Voice** — pick any installed voice, adjust speed (default 0.9 — slightly
  slow is clearer for kids) and pitch.
- **Sentence building toggle** — off = every tap just speaks (simpler).
- **Backup** — export/import every customization as a JSON file to move
  between devices.

All customization persists in `localStorage` (versioned schema, no account,
no server, no analytics).

## Vocabulary

Every button lives in [`lib/vocabulary.ts`](lib/vocabulary.ts) — one typed
file; edit it to change words, colors, or screens. Pictogram downloads are
driven by [`scripts/fetch-pictograms.mjs`](scripts/fetch-pictograms.mjs),
which pins a hand-verified ARASAAC id per word.

## License & credits

- Pictographic symbols: **Sergio Palao / [ARASAAC](https://arasaac.org)**,
  licensed **CC BY-NC-SA**, property of the Government of Aragón (Spain).
  Because the symbols are non-commercial, this app must remain free — no
  ads, no payments, ever.
- Talk Buddy is a communication aid, not a medical device. For a
  personalized AAC plan, consult a speech-language pathologist.
