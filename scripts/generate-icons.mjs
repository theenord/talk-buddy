#!/usr/bin/env node
/**
 * Renders the Talk Buddy logo (speech bubble with a smile) into the PWA
 * icon set: 192, 512, maskable 512 (extra safe-zone padding), and the iOS
 * apple-touch-icon (180, opaque background).
 *
 * Usage: node scripts/generate-icons.mjs   (requires devDependency: sharp)
 */

import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "icons");

/** pad: fraction of canvas left as margin around the bubble (maskable safe zone) */
function logoSvg({ size, pad, background }) {
  const s = size * (1 - pad * 2);
  const off = size * pad;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${background ? `<rect width="${size}" height="${size}" fill="#FAF7F2"/>` : ""}
  <g transform="translate(${off} ${off}) scale(${s / 64})">
    <path d="M32 6C17.6 6 6 15.8 6 28c0 7.4 4.3 13.9 10.9 17.9-.3 3.3-1.5 6.6-4 9.4-.5.6 0 1.6.8 1.5 5.3-.7 9.8-2.9 13.1-5.4 1.7.3 3.4.5 5.2.5 14.4 0 26-9.8 26-22S46.4 6 32 6z" fill="#FF8A65"/>
    <circle cx="23" cy="25" r="3.2" fill="#4A3F38"/>
    <circle cx="41" cy="25" r="3.2" fill="#4A3F38"/>
    <path d="M22 33.5c2.6 3.6 6.1 5.5 10 5.5s7.4-1.9 10-5.5" fill="none" stroke="#4A3F38" stroke-width="3.4" stroke-linecap="round"/>
  </g>
</svg>`);
}

const ICONS = [
  { file: "icon-192.png", size: 192, pad: 0.06, background: true },
  { file: "icon-512.png", size: 512, pad: 0.06, background: true },
  { file: "icon-maskable-512.png", size: 512, pad: 0.14, background: true },
  { file: "apple-touch-icon.png", size: 180, pad: 0.1, background: true },
];

await mkdir(OUT, { recursive: true });
for (const { file, size, pad, background } of ICONS) {
  await sharp(logoSvg({ size, pad, background }))
    .png()
    .toFile(path.join(OUT, file));
  console.log(`  ✓ icons/${file}`);
}
console.log("Icons generated.");
