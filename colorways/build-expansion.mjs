// Builds palette-expansion.html — the second colourway pass.
// Run: node scripts/review-demo/concepts/colorways/build-expansion.mjs
// The lockup symbols are lifted from Draft 1 (index.html) so the lettering is identical.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/* ---------------------------------------------------------------- colour maths */

const hex2rgb = (h) => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgb2hex = (rgb) =>
  "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a, b, amount) => {
  const A = hex2rgb(a);
  const B = hex2rgb(b);
  return rgb2hex(A.map((v, i) => v + (B[i] - v) * amount));
};
const lum = (hex) => {
  const [r, g, b] = hex2rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

/* ---------------------------------------------------------------- the palettes
   ink    = lettering / dark action
   paper  = the surface the mark sits on (dark field for the field group)
   second = the supporting brand hue shown as the second swatch
   sun    = the single accent, used in the mark and the deal chip
   tag    = text on the sun chip
------------------------------------------------------------------------------- */

const NOW = {
  name: "Grove, as shipped",
  note: "What the app renders today: Grove green on label paper, amber sun, cream everywhere. The picture Ashlee is reacting to.",
  ink: "#1C4A4A",
  inkLabel: "Grove Ink",
  second: "#3C8A5C",
  secondLabel: "Grove Green",
  paper: "#F7EEDC",
  paperLabel: "Label Paper",
  sun: "#C9924A",
  muted: "#7A6B5A",
  tag: "#1C4A4A",
};

const FIELD = [
  {
    name: "Night Sea",
    note: "An earlier pick, outside the four locked directions. Deep teal field, off-white type, sand sun.",
    ink: "#EFE7D6",
    inkLabel: "Type",
    second: "#2E6B6B",
    secondLabel: "Night Green",
    paper: "#10343A",
    paperLabel: "Field",
    sun: "#D8A25C",
    muted: "#A9B0A9",
    tag: "#10343A",
    pick: true,
  },
  {
    name: "Evergreen & Citrus",
    note: "Locked direction. Forest field, chalk type, citrus sun — the Evergreen the client locked, unchanged.",
    ink: "#F2F7F7",
    inkLabel: "Chalk",
    second: "#3F6B4E",
    secondLabel: "Evergreen",
    paper: "#143A2C",
    paperLabel: "Field",
    sun: "#D6C34F",
    muted: "#9FAF9E",
    tag: "#143A2C",
    pick: true,
    dir: true,
  },
  {
    name: "Night Sea · Brass",
    note: "Night Sea with the accent cooled to brass, so it stops reading as gold.",
    ink: "#EFE7D6",
    inkLabel: "Type",
    second: "#8FA498",
    secondLabel: "Sage",
    paper: "#10343A",
    paperLabel: "Field",
    sun: "#A98C4E",
    muted: "#A9A79C",
    tag: "#10343A",
  },
  {
    name: "Harbor Green",
    note: "Greener and cooler than Night Sea; chalk type, amber sun.",
    ink: "#F2F4EE",
    inkLabel: "Chalk",
    second: "#2F6B5C",
    secondLabel: "Harbor",
    paper: "#0F3B31",
    paperLabel: "Field",
    sun: "#E8A33D",
    muted: "#A7B3AC",
    tag: "#0F3B31",
  },
  {
    name: "Deep Pine",
    note: "Locked direction. Evergreen one green deeper: the Night Sea field, chalk type, sand sun, and no yellow.",
    ink: "#F2F7F7",
    inkLabel: "Chalk",
    second: "#3F6B4E",
    secondLabel: "Evergreen",
    paper: "#0C2A22",
    paperLabel: "Field",
    sun: "#D8A25C",
    muted: "#9FAF9E",
    tag: "#0C2A22",
    dir: true,
  },
  {
    name: "Spruce & Chalk",
    note: "A blue-leaning spruce; chalk type keeps it from going country-club.",
    ink: "#F5F6F2",
    inkLabel: "Chalk",
    second: "#4A7A66",
    secondLabel: "Spruce",
    paper: "#173A33",
    paperLabel: "Field",
    sun: "#DFAF4E",
    muted: "#A3B0A9",
    tag: "#173A33",
  },
  {
    name: "Teal Ink & Marigold",
    note: "Field pushed fully to teal; marigold is the only warm thing on the page.",
    ink: "#F1F3EE",
    inkLabel: "Chalk",
    second: "#2F7078",
    secondLabel: "Teal",
    paper: "#0E3A3F",
    paperLabel: "Field",
    sun: "#E4A11B",
    muted: "#A2AFAE",
    tag: "#0E3A3F",
  },
  {
    name: "Midnight Pine & Sea Glass",
    note: "The light itself is green-tinted, so cream is not doing any of the work.",
    ink: "#DDE8DF",
    inkLabel: "Sea Glass",
    second: "#46705F",
    secondLabel: "Pine",
    paper: "#0D2B26",
    paperLabel: "Field",
    sun: "#C9A227",
    muted: "#A6B3AA",
    tag: "#0D2B26",
  },
  {
    name: "Forest & Salt",
    note: "Field green, salt-white type, clay sun. Warmer than the rest without beige.",
    ink: "#F6F7F4",
    inkLabel: "Salt",
    second: "#4C6E52",
    secondLabel: "Forest",
    paper: "#123529",
    paperLabel: "Field",
    sun: "#D08A55",
    muted: "#A5AEA6",
    tag: "#123529",
  },
  {
    name: "Pelican Ink",
    note: "The greenest black on the board, with coral as the deal colour.",
    ink: "#F7F8F3",
    inkLabel: "Chalk",
    second: "#3A7370",
    secondLabel: "Teal",
    paper: "#0B2F2E",
    paperLabel: "Field",
    sun: "#D9664A",
    muted: "#A4B0AD",
    tag: "#0B2F2E",
  },
  {
    name: "Cypress & Celadon",
    note: "Celadon type on near-black green: the softest of the fields, still not cream.",
    ink: "#CFE0D6",
    inkLabel: "Celadon",
    second: "#3F6B55",
    secondLabel: "Cypress",
    paper: "#0E2E24",
    paperLabel: "Field",
    sun: "#C9924A",
    muted: "#9FB2A6",
    tag: "#0E2E24",
  },
];

const INK_ON_LIGHT = [
  {
    name: "Grove on Chalk",
    note: "Today's green, moved onto chalk. Same brand, none of the beige.",
    ink: "#1C4A4A",
    inkLabel: "Grove Ink",
    second: "#3C8A5C",
    secondLabel: "Grove Green",
    paper: "#F7F8F3",
    paperLabel: "Chalk",
    sun: "#C9924A",
    muted: "#6F7C74",
    tag: "#1C4A4A",
  },
  {
    name: "Pine on White",
    note: "Deep pine type on pure white. The cleanest version of green-as-ink.",
    ink: "#0B3B2C",
    inkLabel: "Pine",
    second: "#2E6B4F",
    secondLabel: "Evergreen",
    paper: "#FFFFFF",
    paperLabel: "White",
    sun: "#E9A63C",
    muted: "#6E7A70",
    tag: "#0B3B2C",
  },
  {
    name: "Moss on Stone",
    note: "Moss green and clay, on a warm grey that is not beige.",
    ink: "#2F4A33",
    inkLabel: "Moss",
    second: "#5C7A4E",
    secondLabel: "Sage",
    paper: "#E8E8E3",
    paperLabel: "Stone",
    sun: "#C9714B",
    muted: "#6C6A5C",
    tag: "#2F4A33",
  },
  {
    name: "Sea Island",
    note: "Blue-green ink on a pale mint paper, sand accent.",
    ink: "#1B4A44",
    inkLabel: "Sea Island",
    second: "#2F7A6E",
    secondLabel: "Marsh",
    paper: "#EFF2EE",
    paperLabel: "Mint",
    sun: "#D8A25C",
    muted: "#6D7A72",
    tag: "#1B4A44",
  },
  {
    name: "Island Pine",
    note: "Sea Island with the blue taken out: forest ink on the same mint paper, sand accent.",
    ink: "#143A2C",
    inkLabel: "Forest",
    second: "#3F6B4E",
    secondLabel: "Pine",
    paper: "#EFF2EE",
    paperLabel: "Mint",
    sun: "#D8A25C",
    muted: "#6D7A72",
    tag: "#143A2C",
    dir: true,
  },
  {
    name: "Deep Pine on Chalk",
    note: "The locked Deep Pine turned around: the same green as ink on chalk, sand accent, white cards.",
    ink: "#0C2A22",
    inkLabel: "Deep Pine",
    second: "#3F6B4E",
    secondLabel: "Pine",
    paper: "#F7FAF9",
    paperLabel: "Chalk",
    sun: "#D8A25C",
    muted: "#6D7A72",
    tag: "#0C2A22",
    dir: true,
  },
  {
    name: "Evergreen 60·30·10",
    note: "The one test: 60 chalk, 30 green (type, mark and action), 10 pale old-Florida orange on the sun and the chip.",
    ink: "#1F4A39",
    inkLabel: "Evergreen",
    second: "#2F6B4E",
    secondLabel: "Pine",
    paper: "#F8F8F3",
    paperLabel: "Chalk",
    sun: "#CE9070",
    muted: "#6E7A6E",
    tag: "#1F4A39",
  },
  {
    name: "Basil & Brick",
    note: "Basil ink with a brick sun; the accent stops being gold.",
    ink: "#1E3B24",
    inkLabel: "Basil",
    second: "#4C7A54",
    secondLabel: "Leaf",
    paper: "#F4F5F1",
    paperLabel: "Chalk",
    sun: "#B4553B",
    muted: "#6B7466",
    tag: "#1E3B24",
  },
  {
    name: "Ink & Gold",
    note: "The greenest black type, chalk page, one gold sun.",
    ink: "#1A2B24",
    inkLabel: "Ink",
    second: "#3C6B52",
    secondLabel: "Fern",
    paper: "#F3F2EC",
    paperLabel: "Chalk",
    sun: "#C8A24A",
    muted: "#6E7568",
    tag: "#1A2B24",
  },
];

const OFF_GREEN = [
  {
    name: "Civic Cobalt",
    note: "The strongest non-green option: a navy field a city could actually own. Archived: not one of the four locked directions.",
    ink: "#F3F4F1",
    inkLabel: "Chalk",
    second: "#3A5AA8",
    secondLabel: "Cobalt",
    paper: "#16295C",
    paperLabel: "Field",
    sun: "#D9A441",
    muted: "#9FA8BC",
    tag: "#16295C",
  },
  {
    name: "Market Press",
    note: "Mulberry field with a rose sun. Reads local-editorial, not corporate.",
    ink: "#F6F1F4",
    inkLabel: "Chalk",
    second: "#7A3A57",
    secondLabel: "Plum",
    paper: "#4A1B33",
    paperLabel: "Field",
    sun: "#D27390",
    muted: "#B0A1AA",
    tag: "#4A1B33",
  },
  {
    name: "Oxblood & Chalk",
    note: "Deep wine field, chalk type, antique gold. The most traditional here.",
    ink: "#F6F4F1",
    inkLabel: "Chalk",
    second: "#7E2E3C",
    secondLabel: "Oxblood",
    paper: "#4A1220",
    paperLabel: "Field",
    sun: "#D9A24B",
    muted: "#B3A6A4",
    tag: "#4A1220",
  },
  {
    name: "Ink & Marigold",
    note: "No brand hue at all — black field, chalk type, one marigold. The high-contrast option.",
    ink: "#F5F5F2",
    inkLabel: "Chalk",
    second: "#3A3A38",
    secondLabel: "Graphite",
    paper: "#141414",
    paperLabel: "Field",
    sun: "#E9A13B",
    muted: "#A6A6A1",
    tag: "#141414",
  },
  {
    name: "Aubergine & Apricot",
    note: "Purple-black field with apricot. Warmer than it sounds, and nothing like green.",
    ink: "#F3F0EC",
    inkLabel: "Chalk",
    second: "#5B3268",
    secondLabel: "Aubergine",
    paper: "#2E1638",
    paperLabel: "Field",
    sun: "#E08A4B",
    muted: "#AEA3B2",
    tag: "#2E1638",
  },
  {
    name: "Navy & Citron",
    note: "Keeps the citrus you liked, but the field is navy rather than green.",
    ink: "#F2F3EE",
    inkLabel: "Chalk",
    second: "#2C4570",
    secondLabel: "Navy",
    paper: "#101F3A",
    paperLabel: "Field",
    sun: "#CBD24E",
    muted: "#A3ACB8",
    tag: "#101F3A",
  },
  {
    name: "Slate & Butter",
    note: "Cool slate with a butter sun — quiet enough for a business directory.",
    ink: "#F4F4F0",
    inkLabel: "Chalk",
    second: "#405663",
    secondLabel: "Slate",
    paper: "#22303A",
    paperLabel: "Field",
    sun: "#EFC85E",
    muted: "#A8B0B3",
    tag: "#22303A",
  },
  {
    name: "Steel & Coral",
    note: "Steel blue with coral; the friendliest of the cool fields.",
    ink: "#F5F6F4",
    inkLabel: "Chalk",
    second: "#3C5560",
    secondLabel: "Steel",
    paper: "#1E2A32",
    paperLabel: "Field",
    sun: "#E2704F",
    muted: "#A6AEAF",
    tag: "#1E2A32",
  },
  {
    name: "Brick & Salt",
    note: "Terracotta field — a market colour, not a tech one. Salt type.",
    ink: "#F7F5F1",
    inkLabel: "Salt",
    second: "#93513F",
    secondLabel: "Brick",
    paper: "#6E2B22",
    paperLabel: "Field",
    sun: "#E5C27C",
    muted: "#C0AAA4",
    tag: "#6E2B22",
  },
  {
    name: "Mulberry on Chalk",
    note: "The mulberry idea on a light page, if the field feels too heavy for the app.",
    ink: "#5C1F3D",
    inkLabel: "Mulberry",
    second: "#8C3A5C",
    secondLabel: "Rose",
    paper: "#F4F1F3",
    paperLabel: "Shell",
    sun: "#D26C8A",
    muted: "#7A6A72",
    tag: "#5C1F3D",
  },
  {
    name: "Cobalt on Chalk",
    note: "Cobalt as ink rather than field: the latest, cleanest way to leave green.",
    ink: "#1B2C63",
    inkLabel: "Cobalt",
    second: "#2F4E9C",
    secondLabel: "Blue",
    paper: "#F5F6F3",
    paperLabel: "Chalk",
    sun: "#D9A441",
    muted: "#6C7488",
    tag: "#1B2C63",
  },
];

const LIGHTS = [
  { name: "Chalk", hex: "#F7F8F3", note: "The default. Clean, a touch warm." },
  { name: "Salt", hex: "#F2F4EE", note: "A hair cooler and greyer than chalk." },
  { name: "Stone", hex: "#E8E8E3", note: "Neutral fallback if white feels clinical." },
  { name: "Sea Glass", hex: "#DDE8DF", note: "Keeps a little green in the page." },
  { name: "Celadon", hex: "#CFE0D6", note: "The most colour of the lights." },
  { name: "White", hex: "#FFFFFF", note: "What cards and store listings will be anyway." },
];

/* The five that are actually in play: four locked directions and one test.
   Everything else on this board is archive. */
const byName = (list, name) => {
  const hit = list.find((p) => p.name === name);
  if (!hit) throw new Error(`Palette not found on the board: ${name}`);
  return hit;
};

const IN_USE = [
  {
    palette: byName(FIELD, "Evergreen & Citrus"),
    name: "Evergreen & Citrus",
    meta: "Locked · forest field · chalk type · citrus used only in the sun",
  },
  {
    palette: byName(INK_ON_LIGHT, "Island Pine"),
    name: "Island Pine",
    meta: "Locked · forest ink on chalk · sand used only in the sun",
  },
  {
    palette: byName(FIELD, "Deep Pine"),
    name: "Deep Pine",
    meta: "Locked · the deepest field · chalk type · sand only in the sun",
  },
  {
    palette: byName(INK_ON_LIGHT, "Deep Pine on Chalk"),
    name: "Deep Pine on Chalk",
    meta: "Locked · the same green as ink · chalk page · white cards",
  },
  {
    palette: byName(INK_ON_LIGHT, "Evergreen 60·30·10"),
    name: "Evergreen 60·30·10",
    meta: "Test · 60 chalk · 30 green · 10 pale old-Florida orange",
  },
];

/* ---------------------------------------------------------------- render */

const sun = (p) => ({
  hi: mix(p.sun, "#FFFFFF", 0.38),
  mid: mix(p.sun, "#000000", 0.2),
  lo: mix(p.sun, "#000000", 0.38),
});

let num = 0;
const pad = (n) => String(n).padStart(2, "0");

// The deal chip sits on the accent. Use whichever text colour clears the most contrast.
const chipText = (p) => {
  const options = [p.tag, p.ink, p.paper, "#1B1D1F", "#FFFFFF"];
  return options.reduce((best, c) => (contrast(p.sun, c) > contrast(p.sun, best) ? c : best), options[0]);
};

function card(p, extraClass = "") {
  num += 1;
  const s = sun(p);
  const style = [
    `--ink:${p.ink}`,
    `--paper:${p.paper}`,
    `--second:${p.second}`,
    `--sun:${p.sun}`,
    `--sun-hi:${s.hi}`,
    `--sun-mid:${s.mid}`,
    `--sun-lo:${s.lo}`,
    `--muted:${p.muted}`,
    `--tag:${chipText(p)}`,
    `--bar:${p.ink}`,
    `--bar-text:${p.paper}`,
  ].join(";");
  const pick = (p.pick ? `<span class="pick">Trey's pick</span>` : "") + (p.dir ? `<span class="pick dir">Locked</span>` : "");
  return `<article class="palette${extraClass}" style="${style}" data-name="${p.name}">
  <div class="p-head">
    <span class="p-num">${pad(num)}</span>
    <div><h3>${p.name}</h3><p>${p.note}</p></div>
    <div class="p-meta"><span class="ratio" data-ratio>—</span>${pick}</div>
  </div>
  <div class="p-mark"><svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local, ${p.name}"><use href="#mark-daybreak" data-use/></svg></div>
  <div class="p-invert">
    <svg class="lockup" viewBox="-15 -15 490 125" aria-hidden="true"><use href="#mark-daybreak" data-use/></svg>
    <span class="pill">Pass</span>
  </div>
  <div class="p-applied">
    <button class="p-btn">See the market</button>
    <button class="p-btn ghost">Save</button>
    <span class="p-tag">10% off</span>
    <span class="p-link">All deals</span>
  </div>
  <ul class="p-swatches">
    <li><i style="background:var(--ink)"></i><b>${p.inkLabel ?? "Ink"}</b><small>${p.ink}</small></li>
    <li><i style="background:var(--second)"></i><b>${p.secondLabel ?? "Brand"}</b><small>${p.second}</small></li>
    <li><i style="background:linear-gradient(135deg,var(--sun-hi),var(--sun) 55%,var(--sun-lo))"></i><b>Sun</b><small>${p.sun}</small></li>
    <li><i style="background:var(--paper)"></i><b>${p.paperLabel ?? "Paper"}</b><small>${p.paper}</small></li>
    <li><i style="background:var(--muted)"></i><b>Muted</b><small>${p.muted}</small></li>
  </ul>
</article>`;
}

function inUse(p, name, meta) {
  const s = sun(p);
  // Cards inside the app stay chalk even when the palette's type is warm, so the cream is only ever lettering.
  const style = `--paper:${p.paper};--ink:${p.ink};--card:#FAFBF7;--sun:${p.sun};--sun-hi:${s.hi};--sun-mid:${s.mid};--sun-lo:${s.lo}`;
  const cardText = "color:#1b1d1f";
  return `<div class="ip" style="${style}">
  <div class="ip-head"><h3>${name}</h3><span>${meta}</span></div>
  <div class="ip-row">
    <div class="surface phone">
      <div class="ph-head">
        <svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local"><use href="#mark-daybreak" data-use/></svg>
        <span class="ph-city">Fort Myers</span>
      </div>
      <div class="ph-body">
        <p class="ph-kicker">This week</p>
        <h4 class="ph-title">What's on in Fort Myers</h4>
        <p class="ph-sub">Markets to walk, deals from the shops around them.</p>
        <div class="ph-card" style="${cardText}">
          <img src="assets/market.jpg" alt="Clothes on wooden hangers at an outdoor market">
          <div class="ph-card-text">
            <p class="ph-kicker">Next market</p>
            <b>Courtyard Saturday Market</b>
            <span>Sat, Dec 12 · 9 am–1 pm<br>Courtyard Square</span>
            <span class="ph-btn">See the market</span>
          </div>
        </div>
        <p class="ph-kicker ph-sec">Deals near you</p>
        <div class="ph-row">
          <img src="assets/vendor.jpg" alt="">
          <span><b>10% off brewed coffee</b><small>Corner Cup · 0.4 mi</small></span>
          <em style="${cardText}">Save</em>
        </div>
        <div class="ph-row">
          <img src="assets/vendor.jpg" alt="">
          <span><b>Half-price glazing night</b><small>Calusa Clay Studio</small></span>
          <em style="${cardText}">Pass</em>
        </div>
      </div>
      <div class="ph-tabs"><span class="on">Discover</span><span>Market</span><span>Deals</span><span>Profile</span></div>
    </div>
    <div class="surface poster">
      <div class="po-top">
        <svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local"><use href="#mark-daybreak" data-use/></svg>
        <span>Fort Myers<br>edition</span>
      </div>
      <div class="po-mid">
        <p class="po-kicker">Weekend market</p>
        <h4 class="po-title">Courtyard<br>Saturday<br>Market</h4>
        <p class="po-when">Sat, Dec 12 · 9 am–1 pm<br>Courtyard Square, Fort Myers</p>
      </div>
      <div class="po-photo"><img src="assets/vendor.jpg" alt="A vendor carrying brightly coloured textiles at a market"></div>
      <div class="po-foot"><span>Free entry · 34 makers</span><span class="po-sun" aria-hidden="true"></span></div>
    </div>
  </div>
</div>`;
}

const total = 1 + FIELD.length + INK_ON_LIGHT.length + OFF_GREEN.length;

const styles = `
*{box-sizing:border-box}
:root{--chrome-ink:#1b1d1f;--chrome-ink-2:#4b4f52;--chrome-muted:#72777a;--line:#c6c9ca;--board:#eaebe9;
  --sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
body{margin:0;min-width:320px;background:var(--board);color:var(--chrome-ink);font-family:var(--sans);-webkit-font-smoothing:antialiased}
h1,h2,h3,h4,p,ul{margin:0}
ul{padding:0;list-style:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
:focus-visible{outline:2px solid var(--chrome-ink);outline-offset:3px}
.defs{position:absolute;width:0;height:0;overflow:hidden}
.review-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;min-height:60px;padding:8px max(4vw,18px);background:#f6f7f5;border-bottom:1px solid var(--line)}
.project{font-size:13.5px;font-weight:600;letter-spacing:-.01em}
.project span{color:#a4a8a6;margin:0 6px}
.switches{display:flex;flex-wrap:wrap;gap:10px}
.switch{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--line);border-radius:6px;background:#f2f3f2}
.switch button{min-height:32px;padding:0 12px;border-radius:4px;font-size:12.5px;font-weight:600;color:var(--chrome-ink-2)}
.switch button[aria-pressed="true"]{background:var(--chrome-ink);color:#fff}
.board{max-width:1340px;margin:0 auto;padding:32px 40px 26px}
.intro{border-bottom:1px solid #a9adaa;padding-bottom:24px}
.eyebrow{font:600 11px/1.5 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--chrome-muted)}
.intro h1{font:italic 400 clamp(32px,4.6vw,56px)/1.03 "Times New Roman",Times,serif;letter-spacing:-.025em;max-width:17em;margin-top:10px}
.premise{margin-top:16px;max-width:72ch;font-size:15.5px;line-height:1.6;color:var(--chrome-ink-2)}
.premise b{color:var(--chrome-ink);font-weight:600}
.legend{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:18px;font-size:12.5px;color:var(--chrome-muted)}
.legend li{display:flex;align-items:center;gap:8px}
.key{width:16px;height:16px;border-radius:3px;border:1px solid #0002;flex:none}
.today{margin-top:24px;border:1px solid #a9adaa;border-radius:6px;background:#fbfbf9;padding:18px 20px}
.today h2{font-size:14px;letter-spacing:-.01em}
.today p{font-size:13px;line-height:1.55;color:var(--chrome-muted);margin-top:6px;max-width:86ch}
.today-sample{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px;background:#F7EEDC;border:1px solid #00000014;border-radius:5px;padding:12px}
.today-sample .ts-pill{background:#3C8A5C;color:#fff;font-size:11px;font-weight:700;border-radius:3px;padding:3px 8px}
.today-sample .ts-btn{background:#3C8A5C;color:#fff;font-size:12px;font-weight:600;border-radius:4px;padding:8px 14px}
.today-sample .ts-h{font:700 15px/1.2 var(--sans);color:#1C4A4A}
.today-sample small{font-size:11.5px;color:#7A6B5A}
.today-swatches{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;margin-top:12px}
.today-swatches li{font-size:10px;color:var(--chrome-ink-2)}
.today-swatches i{display:block;height:26px;border-radius:3px;border:1px solid #00000014;margin-bottom:4px}
.today-swatches b{display:block;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.today-swatches small{display:block;font:400 9.5px/1.3 var(--mono);color:var(--chrome-muted)}
.palettes{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:22px;padding:24px 0 8px}
.group-label{grid-column:1/-1;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--chrome-muted)}
.group-label:not(:first-child){margin-top:18px;border-top:1px solid #b6bab7;padding-top:22px}
.section-note{grid-column:1/-1;max-width:88ch;margin-top:-10px;font-size:13.5px;line-height:1.55;color:var(--chrome-ink-2);padding-bottom:4px}
.section-note b{color:var(--chrome-ink);font-weight:600}
.palette{--paper:var(--paper);display:flex;flex-direction:column;background:#fbfbf9;border:1px solid #a9adaa;border-radius:5px;padding:14px;box-shadow:0 1px 0 #d2d5d2}
.p-head{display:grid;grid-template-columns:22px minmax(0,1fr) auto;align-items:start;gap:9px;margin-bottom:10px;min-height:62px}
.p-num{font:600 10.5px/18px var(--mono);border:1px solid #b3b7b4;border-radius:3px;min-width:22px;height:18px;display:grid;place-items:center;color:var(--chrome-ink-2)}
.p-head h3{font-size:14px;letter-spacing:-.01em;color:var(--chrome-ink);line-height:1.25}
.p-head p{font-size:11.5px;line-height:1.4;color:var(--chrome-muted);margin-top:3px;max-width:36ch}
.p-meta{display:flex;flex-direction:column;align-items:flex-end;gap:4px;text-align:right}
.pick{font-size:8.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#dfe2dc;color:#3e4a40;border-radius:3px;padding:2px 5px;white-space:nowrap}
.pick.dir{background:#143a2c;color:#f7faf9}
.ratio{font:600 10.5px/1.45 var(--mono);color:var(--chrome-ink-2);white-space:nowrap}
.p-mark{background:var(--paper);color:var(--ink);border:1px solid #00000014;border-radius:4px;display:grid;place-items:center;padding:18px 14px;min-height:104px}
.lockup{display:block;width:100%;height:auto;max-width:300px}
.p-invert{margin-top:8px;background:var(--bar);color:var(--bar-text);--ink:var(--bar-text);border-radius:4px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px}
.p-invert .lockup{max-width:190px}
.p-invert .pill{font-size:9.5px;font-weight:700;padding:3px 6px;border-radius:3px;background:var(--bar-text);color:var(--bar);flex:none}
.p-applied{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;background:var(--paper);border-radius:4px;padding:9px}
.p-btn{background:var(--ink);color:var(--paper);border-radius:4px;font-size:11.5px;font-weight:600;padding:7px 10px;min-height:30px}
.p-btn.ghost{background:transparent;color:var(--ink);border:1px solid color-mix(in srgb,var(--ink) 28%,transparent)}
.p-tag{background:var(--sun);color:var(--tag,var(--ink));font-size:10px;font-weight:700;padding:3px 6px;border-radius:3px}
.p-link{font-size:11.5px;font-weight:600;color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.p-swatches{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin-top:auto;padding-top:11px}
.p-swatches i{display:block;height:28px;border-radius:3px;border:1px solid #00000014;margin-bottom:4px}
.p-swatches b{display:block;font-size:9.5px;font-weight:600;color:var(--chrome-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p-swatches small{display:block;font:400 9px/1.3 var(--mono);color:var(--chrome-muted);text-transform:uppercase}
.lights{margin-top:34px;padding-top:24px;border-top:1px solid #a9adaa}
.lights h2,.inuse h2{font:italic 400 clamp(25px,3.3vw,38px)/1.1 "Times New Roman",Times,serif;letter-spacing:-.02em;max-width:26em}
.lights-note,.inuse-note{margin-top:10px;max-width:76ch;font-size:13.5px;line-height:1.55;color:var(--chrome-ink-2)}
.lights-note b,.inuse-note b{color:var(--chrome-ink);font-weight:600}
.light-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-top:16px}
.light{--field:#10343A;--sun:#D8A25C;border:1px solid #00000020;border-radius:5px;overflow:hidden;background:#fbfbf9}
.light-head{padding:8px 10px;line-height:1.35}
.light-head b{display:block;font-size:11px;letter-spacing:-.01em}
.light-head small{display:block;font:400 9.5px/1.4 var(--mono);color:var(--chrome-muted);text-transform:uppercase}
.light-mark{background:var(--field);padding:14px 12px;display:grid;place-items:center}
.light-card{background:var(--tone);color:var(--field);padding:9px 10px;font-size:9.5px;line-height:1.4}
.light-card b{display:block;font-size:10.5px;margin-bottom:2px}
.light-card span{opacity:.72}
.light-card em{display:block;font-style:normal;margin-top:6px;font-size:9px;letter-spacing:.04em;text-transform:uppercase;opacity:.8}
.inuse{margin-top:34px;padding-top:24px;border-top:1px solid #a9adaa}
.ip{margin-top:26px}
.ip-head{display:flex;align-items:baseline;gap:9px;margin-bottom:10px;flex-wrap:wrap}
.ip-head h3{font-size:15px;letter-spacing:-.01em}
.ip-head span{font:600 10px/1.4 var(--mono);color:var(--chrome-muted);letter-spacing:.03em}
.ip-row{display:grid;grid-template-columns:minmax(0,352px) minmax(0,286px);gap:24px;align-items:start}
.surface{background:var(--paper);color:var(--ink);border-radius:14px;overflow:hidden;border:1px solid #0002;box-shadow:0 2px 10px #00000016}
.phone{display:flex;flex-direction:column;height:626px}
.ph-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 15px;border-bottom:1px solid color-mix(in srgb,var(--ink) 18%,transparent)}
.ph-head .lockup{max-width:118px}
.ph-city{font-size:9.5px;letter-spacing:.05em;opacity:.72;white-space:nowrap}
.ph-body{padding:14px 14px 0;flex:1;overflow:hidden}
.ph-kicker{font-size:8.5px;letter-spacing:.16em;text-transform:uppercase;opacity:.7}
.ph-title{font:italic 400 22px/1.06 "Times New Roman",Times,serif;margin:5px 0 4px;letter-spacing:-.02em}
.ph-sub{font-size:10.5px;line-height:1.45;opacity:.78}
.ph-card{background:var(--card);border-radius:6px;overflow:hidden;margin-top:12px}
.ph-card img{width:100%;height:104px;object-fit:cover;display:block}
.ph-card-text{padding:10px 11px 12px}
.ph-card-text b{display:block;font-size:13px;line-height:1.2;letter-spacing:-.02em;margin:3px 0 4px}
.ph-card-text span{display:block;font-size:9.5px;line-height:1.4;color:#5c5b52}
.ph-card-text span.ph-btn{display:inline-block;margin-top:9px;background:var(--paper);color:var(--ink);font-size:9.5px;font-weight:600;padding:6px 10px;border-radius:3px}
.ph-sec{margin-top:14px;opacity:.85}
.ph-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 14%,transparent)}
.ph-row img{width:34px;height:34px;border-radius:3px;object-fit:cover;flex:none}
.ph-row b{display:block;font-size:10.5px;font-weight:600;line-height:1.25}
.ph-row small{display:block;font-size:9px;opacity:.66;margin-top:1px}
.ph-row em{margin-left:auto;font-style:normal;font-size:8.5px;font-weight:700;background:var(--card);padding:2px 5px;border-radius:2px;flex:none}
.ph-tabs{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid color-mix(in srgb,var(--ink) 18%,transparent);padding:9px 0 10px;font-size:9px;text-align:center}
.ph-tabs span{opacity:.6}
.ph-tabs .on{opacity:1;font-weight:700;color:var(--ink)}
.poster{display:flex;flex-direction:column;padding:16px 15px;height:626px}
.po-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid color-mix(in srgb,var(--ink) 30%,transparent)}
.po-top .lockup{max-width:104px}
.po-top span{font-size:8px;letter-spacing:.14em;text-transform:uppercase;opacity:.7;text-align:right;line-height:1.5}
.po-mid{padding-top:18px}
.po-kicker{font-size:8.5px;letter-spacing:.18em;text-transform:uppercase;opacity:.72}
.po-title{font:italic 400 33px/.98 "Times New Roman",Times,serif;letter-spacing:-.025em;margin:9px 0 10px}
.po-when{font-size:10px;line-height:1.5;opacity:.82}
.po-photo{margin-top:auto;border-radius:4px;overflow:hidden}
.po-photo img{width:100%;height:206px;object-fit:cover;display:block}
.po-foot{display:flex;justify-content:space-between;align-items:end;gap:10px;padding-top:11px;font-size:8.5px;letter-spacing:.1em;text-transform:uppercase;opacity:.78}
.po-sun{width:15px;height:15px;border-radius:50%;background:var(--sun);flex:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--sun) 28%,transparent)}
.notes{display:grid;gap:10px;margin-top:32px;padding-top:24px;border-top:1px solid #a9adaa}
.notes h2{font-size:14px;letter-spacing:-.01em;margin-top:8px}
.notes h2:first-child{margin-top:0}
.notes ul{display:grid;gap:8px;max-width:84ch}
.notes li{font-size:13.5px;line-height:1.55;color:var(--chrome-ink-2);padding-left:16px;position:relative}
.notes li::before{content:"";position:absolute;left:0;top:8px;width:5px;height:5px;border:1px solid var(--chrome-ink-2);border-radius:50%}
.notes b{color:var(--chrome-ink);font-weight:600}
.review-foot{display:flex;justify-content:space-between;gap:10px;margin-top:22px;padding-top:14px;border-top:1px solid var(--line);font-size:11.5px;color:var(--chrome-muted)}
@media(max-width:1200px){.light-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:980px){.board{padding:24px 18px 20px}.today-swatches{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:860px){.ip-row{grid-template-columns:minmax(0,1fr)}.phone,.poster{max-width:352px;margin:0 auto}}
@media(max-width:720px){.light-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.intro h1{font-size:31px}.today-swatches{grid-template-columns:repeat(3,minmax(0,1fr))}.p-swatches b{font-size:9px}.p-swatches small{font-size:8.5px}.review-foot{flex-direction:column;gap:4px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
`;

const body = `<header class="review-bar">
  <span class="project">Rise Local <span>/</span> Colourways <span>/</span> Second pass</span>
  <div class="switches">
    <div class="switch" role="group" aria-label="Mark">
      <button data-mark="daybreak" aria-pressed="true">Daybreak</button>
      <button data-mark="contour" aria-pressed="false">Contour</button>
    </div>
  </div>
</header>

<main class="board">
  <div class="intro">
    <p class="eyebrow">${total} palettes · December 2, 2026 · colour only</p>
    <h1>Where the green goes — and what could replace it.</h1>
    <p class="premise">Draft 1 asked whether green was the problem. This pass tests the answer three ways, on the same lockup, market card and action row: <b>green as the whole field</b> (the direction you picked), <b>green as ink on a light that is not cream</b>, and <b>no green at all</b>, built as a field rather than a pale wash. Cream and beige are pulled back to a short list of cool lights, so the page stops being the brand and starts holding it. Nothing here is finished brand work — it is a colour test on the mark, type and layout already on the other boards.</p>
    <ul class="legend">
      <li><span class="key" style="background:#1b1d1f"></span>Ink: lettering and the one main action</li>
      <li><span class="key" style="background:#e9a63c"></span>Sun: the single accent, in the mark and the deal chip</li>
      <li><span class="key" style="background:#f7f8f3;border-color:#1b1d1f"></span>Surface: the page under everything</li>
      <li><span class="key" style="border-color:#1b1d1f;background:transparent"></span>Each figure is ink-to-surface contrast; the chip is accent-to-its-text</li>
    </ul>

    <div class="today">
      <h2>What the app renders today</h2>
      <p>Read from the local build: the page is warm cream, the headings are deep teal, and every action — the primary button, the tab, the “Member Only” tag — is the same mid-green #3C8A5C. One amber sun sits in the lockup. There is no dark surface anywhere, so the cream carries the whole brand and the green sits on top of it as a wash. That is the thing to move away from, whether or not green survives.</p>
      <div class="today-sample">
        <span class="ts-h">Courtyard Saturday Market</span>
        <span class="ts-pill">Member Only</span>
        <span class="ts-btn">Join to unlock</span>
        <small>Grove green on label paper, as shipped</small>
      </div>
      <ul class="today-swatches">
        <li><i style="background:#3C8A5C"></i><b>Grove Green</b><small>#3C8A5C</small></li>
        <li><i style="background:#1C4A4A"></i><b>Grove Ink</b><small>#1C4A4A</small></li>
        <li><i style="background:#2A201A"></i><b>Ink</b><small>#2A201A</small></li>
        <li><i style="background:#F7EEDC"></i><b>Label Paper</b><small>#F7EEDC</small></li>
        <li><i style="background:#EDE8DF"></i><b>Paper Dark</b><small>#EDE8DF</small></li>
        <li><i style="background:#C9B89A"></i><b>Shell Sand</b><small>#C9B89A</small></li>
        <li><i style="background:#7A6B5A"></i><b>Dusk</b><small>#7A6B5A</small></li>
      </ul>
    </div>
  </div>

  <div class="palettes">
    <h2 class="group-label">0 · The reference</h2>
    <p class="section-note">The shipped palette, on the same card as everything else, so every other number can be compared against it.</p>
${card(NOW)}

    <h2 class="group-label">1 · Green as the field — the direction you picked</h2>
    <p class="section-note"><b>Evergreen &amp; Citrus</b> is the field direction that is locked; the nine beside it explored the same idea before the four were chosen. <b>The field is the brand, the lettering is light, the sun is the only hue.</b> Deep Pine and Deep Pine on Chalk were drawn to carry no yellow at all; Evergreen keeps the citrus the client locked. Cream is largely retired here: chalk, salt, sea glass and celadon do the work, and Night Sea is kept for reference rather than as a direction.</p>
${FIELD.map((p) => card(p, " field")).join("\n")}

    <h2 class="group-label">2 · Green as ink, on a light that isn't cream</h2>
    <p class="section-note">The other way to keep green: keep the page light but <b>stop painting it beige</b>. Dark green type, a chalk or white or stone page, one accent. This is the smallest change from today's app and the safest if the Pass and the dashboard need to stay light.</p>
${INK_ON_LIGHT.map((p) => card(p)).join("\n")}

    <h2 class="group-label">3 · Away from green — built as a field, not a wash</h2>
    <p class="section-note">The honest test of Ashlee's instinct. Pale green failed because it is neither neutral nor a colour; these commit to a strong field and let chalk carry the type. Cobalt, mulberry, oxblood, black, aubergine, navy, slate, terracotta — each with a single accent and no second hue. <b>If she wants out of green, this is what out of green can look like without going generic.</b></p>
${OFF_GREEN.map((p) => card(p, " field")).join("\n")}
  </div>

  <section class="lights" aria-labelledby="lights-head">
    <h2 id="lights-head">Light without cream.</h2>
    <p class="lights-note">Six replacements for cream, each shown on the Night Sea field and as a card panel. <b>Chalk</b> is the default and the closest in feel to today's paper without the beige; <b>salt</b> and <b>stone</b> are the neutral fallbacks; <b>sea glass</b> and <b>celadon</b> keep a little green; <b>white</b> is what cards and store listings will be anyway. Pick one light and the field group can run the whole app.</p>
    <div class="light-grid">
${LIGHTS.map(
  (l) => `      <div class="light" style="--tone:${l.hex}">
        <div class="light-head"><b>${l.name}</b><small>${l.hex}</small></div>
        <div class="light-mark"><svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local"><use href="#mark-daybreak" data-use/></svg></div>
        <div class="light-card"><b>Courtyard Saturday Market</b><span>Sat, Dec 12 · 9 am–1 pm</span><em>${l.note}</em></div>
      </div>`
).join("\n")}
    </div>
  </section>

  <section class="inuse" aria-labelledby="inuse-head">
    <h2 id="inuse-head">In use: the four directions and the test.</h2>
    <p class="inuse-note">The same phone homepage and market poster for every colourway still in play — the four locked directions and the one 60·30·10 test — so they can be judged as a product and not as swatches. In every block the accent is cut back to one moment: the sun in the mark and a dot on the poster. Buttons, tags and the active tab stay chalk, so the light never competes with the field. Deep Pine and Deep Pine on Chalk carry no yellow; Evergreen keeps its citrus. The phone carries the four-tab direction: Discover, Market, Deals, Profile.</p>
${IN_USE.map((u) => inUse(u.palette, u.name, u.meta)).join("\n")}
  </section>

  <section class="notes">
    <h2>What this pass is testing</h2>
    <ul>
      <li><b>Green was not the problem; the wash was.</b> Card 0 is the shipped app on the same card as the rest — one mid-green on cream. Every field here gives green (or its replacement) a job it can hold: a surface to sit on, or lettering with weight. That is the difference Ashlee is feeling, in a form she can point at.</li>
      <li><b>Cream is optional.</b> Six cool lights; the only warm off-white left is on the Evergreen field, where it is type rather than page. If the directions still work on chalk, the cream can go entirely and the beige debate ends.</li>
      <li><b>One accent, always.</b> Each palette has a single sun; the four tones in the mark are shades of it. Scattered accent colours are the other half of why the current look feels busy.</li>
      <li><b>Contrast is printed, not asserted.</b> Every card shows its lettering-to-surface ratio and the chip's accent-to-text ratio. All of them clear 7:1 for text and 4.5:1 for the chip, so none of this is only a mood board.</li>
    </ul>
    <h2>Three questions for Ashlee</h2>
    <ul>
      <li><b>Dark or light?</b> When she pictures Rise Local in three years, is the page a field with light type, or paper with dark type? That single answer removes half this board.</li>
      <li><b>What should the accent do?</b> Keep a warm sun (sand, brass, amber) or move to citrus, clay or rose? It is the one place a second colour is allowed.</li>
      <li><b>If green goes, what replaces it?</b> Cobalt, mulberry, oxblood, black, or nothing at all — and does the answer still feel like a Southwest Florida market rather than a fintech app?</li>
    </ul>
  </section>

  <footer class="review-foot">Fort Myers edition <span>Fictional listings · Dec 2, 2026 · Colour only; mark, type and layout unchanged from Draft 1 · ${total} palettes</span></footer>
</main>

<script>
const root = document.documentElement;

function setMark(value) {
  root.dataset.mark = value;
  for (const b of document.querySelectorAll("[data-mark]")) b.setAttribute("aria-pressed", String(b.dataset.mark === value));
  for (const use of document.querySelectorAll("use[data-use]")) use.setAttribute("href", "#mark-" + value);
}

function parseRGB(s) {
  return s.match(/[\\d.]+/g).map(Number).slice(0, 3);
}

function lum(rgb) {
  const [r, g, b] = rgb.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function label() {
  for (const card of document.querySelectorAll(".palette")) {
    const mark = card.querySelector(".p-mark");
    const tag = card.querySelector(".p-tag");
    const style = getComputedStyle(mark);
    const text = ratio(parseRGB(style.backgroundColor), parseRGB(style.color));
    const chip = ratio(parseRGB(getComputedStyle(tag).backgroundColor), parseRGB(getComputedStyle(tag).color));
    card.querySelector("[data-ratio]").textContent = text.toFixed(1) + ":1 · chip " + chip.toFixed(1);
  }
}

for (const b of document.querySelectorAll("[data-mark]")) b.addEventListener("click", () => setMark(b.dataset.mark));
label();
</script>`;

const source = readFileSync(join(here, "index.html"), "utf8");
const defs = source.match(/<svg class="defs"[\s\S]*?<\/svg>/);
if (!defs) throw new Error("Could not find the lockup symbols in index.html");
const markSymbols = defs[0];

const html = `<!doctype html>
<html lang="en" data-mark="daybreak">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rise Local · Colourways · Second pass</title>
<style>${styles}</style>
</head>
<body>
${markSymbols}
${body}
</body>
</html>
`;

writeFileSync(join(here, "palette-expansion.html"), html);

/* ---------------------------------------------------------------- report */

const all = [NOW, ...FIELD, ...INK_ON_LIGHT, ...OFF_GREEN];
let bad = 0;
console.log(`\n${all.length} palettes written to palette-expansion.html\n`);
console.log("  #  palette                      text    chip");
for (const [i, p] of all.entries()) {
  const t = contrast(p.ink, p.paper);
  const c = contrast(p.sun, chipText(p));
  const flag = t < 7 || c < 4.5 ? "  <-- FIX" : "";
  if (flag) bad += 1;
  console.log(
    `  ${String(i).padStart(2)} ${p.name.padEnd(28)} ${t.toFixed(1).padStart(5)}  ${c.toFixed(1).padStart(5)}${flag}`
  );
}
console.log(bad ? `\n${bad} below target` : "\nAll palettes clear 7:1 text / 4.5:1 chip.");
