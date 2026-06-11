#!/usr/bin/env node
/**
 * Fetch ARASAAC pictograms for every word in the Talk Buddy vocabulary.
 *
 * Pictograms by Sergio Palao / ARASAAC (https://arasaac.org), CC BY-NC-SA.
 * Property of the Government of Aragón, Spain. Non-commercial use only.
 *
 * Usage: node scripts/fetch-pictograms.mjs [--force]
 *
 * Most entries pin an exact ARASAAC pictogram id ({ id }) that was chosen by
 * probing the search API and visually reviewing candidates — the plain search
 * endpoint ranks badly for verbs (it returns an unrelated fallback result,
 * #39109, when nothing matches). Entries may instead provide search terms
 * ({ terms }) which are tried in order, preferring exact keyword matches.
 * Images land in public/pictograms/{slug}.png and manifest.json records what
 * was fetched so choices can be audited.
 */

import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "pictograms");
const FORCE = process.argv.includes("--force");

/** slug -> { id } (pinned, verified) or { terms: [...] } (search fallback) */
const PICTOGRAMS = {
  // ---- core words (home screen) ----
  i: { id: 6632 }, // I / me (pointing to self)
  you: { id: 6625 }, // you (pointing at other)
  want: { id: 5441 }, // want / I want
  like: { id: 37826 }, // like / I like that
  "dont-like": { id: 37825 }, // dislike / I don't like that (pairs with 37826)
  more: { id: 5508 },
  "all-done": { id: 28429 }, // finish / I have finished!
  go: { id: 8142 },
  stop: { id: 7196 },
  help: { id: 32648 }, // help / aid / assist
  eat: { id: 6456 },
  drink: { id: 6061 },
  play: { id: 6537 },
  open: { id: 4549 },
  "give-me": { id: 28431 }, // give / offer / hand
  it: { id: 31670 },
  that: { id: 6906 }, // that one
  come: { id: 32669 }, // come / beckon
  look: { id: 6564 }, // see / look / watch
  turn: { id: 7158 }, // turn-taking (same symbol family as "my turn")
  // advanced-only core words
  up: { id: 5388 },
  down: { id: 5355 }, // below / beneath
  in: { id: 7034 },
  out: { id: 2806 }, // exit / go out
  on: { id: 7814 }, // on / over
  off: { id: 27518 }, // switch off

  // ---- sidebar ----
  yes: { id: 5584 },
  no: { id: 5526 },
  oops: { id: 22198 }, // incorrect / wrong
  "look-at-me": { id: 6564 }, // look (eye + arrow) — clearest attention symbol

  // ---- feelings ----
  happy: { id: 35533 },
  sad: { id: 35545 },
  mad: { id: 35539 }, // angry
  scared: { id: 35535 },
  tired: { id: 35537 },
  sick: { id: 3308 }, // ill / sick
  hurt: { id: 2367 }, // pain
  excited: { id: 39090 },
  silly: { id: 8593 }, // amusing / comical
  calm: { id: 31310 },
  hungry: { id: 4962 },
  thirsty: { id: 4963 },
  hot: { id: 2300 },
  cold: { id: 4652 },
  "need-a-break": { id: 16643 }, // rest / have a rest
  "need-a-hug": { id: 4550 }, // hug
  bored: { id: 35531 },
  proud: { id: 31408 },

  // ---- food ----
  water: { id: 32464 },
  juice: { id: 11461 },
  milk: { id: 2445 },
  snack: { id: 4694 },
  cookie: { id: 8312 },
  cracker: { id: 37883 },
  apple: { id: 2462 },
  banana: { id: 2530 },
  pizza: { id: 2527 },
  "chicken-nuggets": { id: 31378 },
  "mac-and-cheese": { id: 39119 }, // macaroni (carbonara) — closest match
  cereal: { id: 34749 },
  "ice-cream": { id: 3348 },
  candy: { id: 2686 },
  sandwich: { id: 2281 },
  yogurt: { id: 2618 },
  "all-done-eating": { id: 28429 }, // same symbol as "all done" (consistent)

  // ---- play ----
  outside: { id: 5475 },
  park: { id: 5379 },
  swing: { id: 4608 },
  slide: { id: 4759 },
  ball: { id: 2269 }, // soccer ball
  bubbles: { id: 6945 },
  blocks: { id: 4935 }, // construction blocks
  cars: { id: 2340 }, // toy car
  dolls: { id: 26238 },
  tablet: { id: 28099 },
  tv: { id: 25498 },
  music: { id: 24791 },
  dance: { id: 35747 },
  book: { id: 25191 },
  swim: { id: 6568 },
  trampoline: { id: 23891 },
  "my-turn": { id: 7158 }, // my turn / it's my turn
  "your-turn": { id: 6625 }, // "you" (no dedicated pictogram exists)
  again: { id: 37163 },
  puzzle: { id: 2540 },
  paint: { id: 2348 }, // paint / colour
  "i-want-to-play": { id: 6537 }, // same symbol as "play"

  // ---- people ----
  mom: { id: 2458 },
  dad: { id: 31146 },
  grandma: { id: 23710 },
  grandpa: { id: 23718 },
  brother: { id: 2423 },
  sister: { id: 2422 },
  teacher: { id: 6556 },
  friend: { id: 25790 },
  baby: { id: 6060 },
  dog: { id: 7202 },
  cat: { id: 7114 },
  me: { id: 6632 }, // same as "I" (same concept, consistent)

  // ---- places ----
  home: { id: 6964 },
  school: { id: 32446 },
  bathroom: { id: 5921 }, // toilet / bathroom
  bedroom: { id: 5988 },
  kitchen: { id: 10752 },
  car: { id: 2339 },
  store: { id: 35695 },
  "grandmas-house": { id: 6876 }, // grandparents
  doctor: { id: 6561 },

  // ---- body & help ----
  "it-hurts": { id: 2367 }, // pain (same symbol as "hurt", consistent)
  head: { id: 2673 },
  tummy: { id: 2786 }, // belly / tummy
  ear: { id: 2871 },
  mouth: { id: 2663 },
  teeth: { id: 2737 },
  hand: { id: 2928 },
  foot: { id: 25327 },
  "i-feel-sick": { id: 3308 }, // same as "sick"
  "need-bathroom": { id: 5921 }, // same as "bathroom" (consistent)
  "too-loud": { id: 7157 }, // noise is disturbing me
  "too-bright": { id: 7252 }, // sun
  medicine: { id: 8163 },
  "band-aid": { id: 8331 },

  // ---- social ----
  hello: { id: 6522 },
  "bye-bye": { id: 6028 }, // goodbye
  please: { id: 8195 },
  "thank-you": { id: 8129 },
  sorry: { id: 11625 },
  "i-love-you": { id: 11519 }, // love
  "good-morning": { id: 6944 },
  "good-night": { id: 6942 },
  "how-are-you": { id: 11597 },
  "whats-that": { id: 32771 }, // what is it?
  "watch-this": { id: 16823 }, // show / present
  "leave-me-alone": { id: 7076 },

  // ---- category tab icons ----
  star: { id: 2752 },
  food: { id: 4610 },
  family: { id: 38351 },
  body: { id: 6473 },
  talk: { id: 6517 }, // speak / talk
};

const API = "https://api.arasaac.org/api/pictograms/en/search/";
const IMG = (id) => `https://static.arasaac.org/pictograms/${id}/${id}_300.png`;

// The search API returns this unrelated pictogram when nothing really matches.
const JUNK_FALLBACK_ID = 39109;

async function searchTerm(term) {
  const res = await fetch(API + encodeURIComponent(term));
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`search "${term}" -> HTTP ${res.status}`);
  return res.json();
}

/** Prefer a result whose keyword list contains the term verbatim. */
function pickResult(results, term) {
  const usable = results.filter((r) => r._id !== JUNK_FALLBACK_ID);
  const t = term.toLowerCase().replace(/\?$/, "");
  const exact = usable.find((r) =>
    (r.keywords ?? []).some((k) => (k.keyword ?? "").toLowerCase() === t)
  );
  return exact ?? usable[0];
}

async function download(id, file) {
  const res = await fetch(IMG(id));
  if (!res.ok) throw new Error(`image #${id} -> HTTP ${res.status}`);
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
}

async function fetchOne(slug, spec) {
  const file = path.join(OUT_DIR, `${slug}.png`);
  if (!FORCE) {
    try {
      await access(file);
      return { slug, skipped: true };
    } catch {
      /* not downloaded yet */
    }
  }
  if (spec.id) {
    await download(spec.id, file);
    return { slug, id: spec.id, pinned: true };
  }
  for (const term of spec.terms ?? []) {
    let results;
    try {
      results = await searchTerm(term);
    } catch (err) {
      console.warn(`  ! ${slug}: ${err.message}`);
      continue;
    }
    const pick = pickResult(Array.isArray(results) ? results : [], term);
    if (!pick) continue;
    await download(pick._id, file);
    const matched =
      (pick.keywords ?? []).map((k) => k.keyword).slice(0, 3).join(", ") || "?";
    return { slug, id: pick._id, term, matched };
  }
  return { slug, failed: true };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const entries = Object.entries(PICTOGRAMS);
  console.log(`Fetching ${entries.length} pictograms from ARASAAC...`);

  const manifest = {};
  const failures = [];
  const CONCURRENCY = 4;
  let next = 0;
  async function worker() {
    while (next < entries.length) {
      const [slug, spec] = entries[next++];
      try {
        const r = await fetchOne(slug, spec);
        if (r.failed) {
          failures.push(slug);
          console.error(`  ✗ ${slug} — no usable result`);
        } else if (r.skipped) {
          manifest[slug] = { id: spec.id, cached: true };
        } else {
          manifest[slug] = { id: r.id, pinned: !!r.pinned, term: r.term, matched: r.matched };
          console.log(`  ✓ ${slug}  #${r.id}${r.term ? ` (via "${r.term}")` : ""}`);
        }
      } catch (err) {
        failures.push(slug);
        console.error(`  ✗ ${slug} — ${err.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  await writeFile(
    path.join(OUT_DIR, "manifest.json"),
    JSON.stringify(manifest, null, 2)
  );

  if (failures.length) {
    console.error(`\n${failures.length} FAILED: ${failures.join(", ")}`);
    process.exitCode = 1;
  } else {
    console.log(`\nAll ${entries.length} pictograms ready in public/pictograms/`);
  }
}

main();
