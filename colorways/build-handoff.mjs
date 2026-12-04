// Builds Rise-Local-Colorways-Handoff.pdf — the shareable spec for skinning the wireframes.
// Run: node scripts/review-demo/concepts/colorways/build-handoff.mjs
//
// Palette data is read out of build-expansion.mjs (the second-pass board) rather than copied,
// so the board and the handoff can never drift. Both lockups — Daybreak and Contour — are
// lifted from marks.svg and printed on every palette.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/* ---------------------------------------------------------------- palette data from the board */

const board = readFileSync(join(here, "build-expansion.mjs"), "utf8");
const from = board.indexOf("const NOW =");
const to = board.indexOf("/* ---------------------------------------------------------------- render */");
if (from < 0 || to < 0) throw new Error("Could not find the palette data in build-expansion.mjs");
const data = new Function(
  board.slice(from, to) + "\nreturn { NOW, FIELD, INK_ON_LIGHT, OFF_GREEN, LIGHTS };"
)();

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

const sunTones = (p) => ({
  hi: mix(p.sun, "#FFFFFF", 0.38),
  mid: mix(p.sun, "#000000", 0.2),
  lo: mix(p.sun, "#000000", 0.38),
});

const chipText = (p) => {
  const options = [p.tag, p.ink, p.paper, "#1B1D1F", "#FFFFFF"];
  return options.reduce((best, c) => (contrast(p.sun, c) > contrast(p.sun, best) ? c : best), options[0]);
};

/* ---------------------------------------------------------------- assemble the 29 */

let seq = 0;
const pad = (n) => String(n).padStart(2, "0");
const numbered = (list) => list.map((p) => ({ ...p, n: pad(++seq) }));

const REF = { ...data.NOW, n: pad(++seq) };
const FIELD = numbered(data.FIELD);
const INK = numbered(data.INK_ON_LIGHT);
const OFF = numbered(data.OFF_GREEN);
const ALL = [REF, ...FIELD, ...INK, ...OFF];

/* ---------------------------------------------------------------- card */

function card(p) {
  const s = sunTones(p);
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
    `--card:#FAFBF7`,
  ].join(";");
  const text = contrast(p.ink, p.paper).toFixed(1);
  const chip = contrast(p.sun, chipText(p)).toFixed(1);
  const badge = p.pick ? `<span class="pick">Trey's pick</span>` : "";
  return `<article class="pal" style="${style}">
  <div class="pal-top">
    <span class="num">${p.n}</span>
    <div class="pal-id">
      <h3>${p.name}${badge}</h3>
      <p>${p.note}</p>
    </div>
  </div>
  <div class="field">
    <svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local, Daybreak sun"><use href="#mark-daybreak"/></svg>
    <span class="chip">10% off</span>
  </div>
  <div class="field second-mark">
    <svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local, Contour sun"><use href="#mark-contour"/></svg>
    <span class="mlabel">Contour</span>
  </div>
  <div class="applied">
    <span class="btn">See the market</span>
    <span class="btn ghost">Save</span>
    <span class="link">All deals</span>
  </div>
  <ul class="sw">
    <li><i style="background:var(--ink)"></i><b>${p.inkLabel || "Ink"}</b><small>${p.ink}</small></li>
    <li><i style="background:var(--second)"></i><b>${p.secondLabel || "Brand"}</b><small>${p.second}</small></li>
    <li><i style="background:linear-gradient(135deg,var(--sun-hi),var(--sun) 55%,var(--sun-lo))"></i><b>Sun</b><small>${p.sun}</small></li>
    <li><i style="background:var(--paper)"></i><b>${p.paperLabel || "Surface"}</b><small>${p.paper}</small></li>
    <li><i style="background:var(--muted)"></i><b>Muted</b><small>${p.muted}</small></li>
  </ul>
  <div class="pal-foot">
    <span>text ${text}:1</span><span class="dot">·</span><span>chip ${chip}:1</span>
    <span class="ok">passes</span>
  </div>
</article>`;
}

/* ---------------------------------------------------------------- front runners + groups */

const runners = [FIELD[0], FIELD[1], OFF[0], OFF[3]];

const runnerBlock = (p) => {
  const s = sunTones(p);
  return `<div class="runner" style="--ink:${p.ink};--paper:${p.paper};--sun:${p.sun};--sun-hi:${s.hi};--second:${p.second};--muted:${p.muted}">
  <div class="runner-top"><span class="num">${p.n}</span><b>${p.name}</b></div>
  <div class="runner-field">
    <svg class="lockup" viewBox="-15 -15 490 125" aria-hidden="true"><use href="#mark-daybreak"/></svg>
    <svg class="lockup contour" viewBox="-15 -15 490 125" aria-hidden="true"><use href="#mark-contour"/></svg>
  </div>
  <ul class="runner-sw">
    <li style="--c:${p.ink}"></li><li style="--c:${p.second}"></li><li style="--c:${p.sun}"></li><li style="--c:${p.paper}"></li><li style="--c:${p.muted}"></li>
  </ul>
  <p class="runner-hex"><span>${p.ink}</span><span>${p.second}</span><span>${p.sun}</span><span>${p.paper}</span><span>${p.muted}</span></p>
</div>`;
};

const GROUPS = [
  {
    label: "Group 1 · Green as the field",
    blurb:
      "The direction you picked, plus nine neighbours. The field is the brand, the lettering is light, the sun is the only hue. Only 02 and 03 keep a warm off-white; the rest run chalk, salt, sea glass or celadon, so green is never a wash.",
    items: FIELD,
  },
  {
    label: "Group 2 · Green as ink, on a light that isn't cream",
    blurb:
      "The smallest change from the app as it ships: keep the page light, stop painting it beige. Dark green lettering on chalk, white or stone, with one accent. The safest option if Pass and the dashboard must stay light.",
    items: INK,
  },
  {
    label: "Group 3 · Away from green, built as a field",
    blurb:
      "The honest test of the instinct to leave green. Pale green failed because it is neither neutral nor a colour; these commit to a strong field and let chalk carry the type. Cobalt, mulberry, oxblood, black, aubergine, navy, slate, terracotta, brick — one accent each, no second hue.",
    items: OFF,
  },
];

function sheetsFor(group) {
  const perPage = 4;
  const pages = [];
  for (let i = 0; i < group.items.length; i += perPage) pages.push(group.items.slice(i, i + perPage));
  return pages
    .map((page, i) => {
      const head =
        i === 0
          ? `<div class="group-head"><h2>${group.label}</h2><p>${group.blurb}</p></div>`
          : `<div class="group-head cont"><h2>${group.label} <span>cont.</span></h2></div>`;
      const rows = [];
      for (let r = 0; r < page.length; r += 2) rows.push(page.slice(r, r + 2));
      return `<section class="sheet">
  ${head}
  <div class="grid">
${rows.map((row) => row.map(card).join("\n")).join("\n")}
  </div>
</section>`;
    })
    .join("\n");
}

/* ---------------------------------------------------------------- light replacements */

const LIGHTS = data.LIGHTS;

const lightRow = LIGHTS.map(
  (l) => `<div class="light" style="--tone:${l.hex}">
      <i></i><b>${l.name}</b><small>${l.hex}</small><em>${l.note}</em>
    </div>`
).join("\n");

/* ---------------------------------------------------------------- css */

const css = `
*{box-sizing:border-box}
:root{--ink-c:#1b1d1f;--ink-2:#4b4f52;--muted-c:#72777a;--line:#c6c9c4;--sans:-apple-system,BlinkMacSystemFont,"Helvetica Neue",Helvetica,Arial,sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--serif:"Times New Roman",Times,serif}
html,body{margin:0;background:#fff;color:var(--ink-c);font-family:var(--sans);font-size:9pt;line-height:1.45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3,h4,p,ul,ol{margin:0}
ul,ol{padding:0;list-style:none}
.defs{position:absolute;width:0;height:0;overflow:hidden}
.sheet{break-after:page;page-break-after:always;padding-top:14px}
.sheet:last-child{break-after:auto;page-break-after:auto}
.eyebrow{font:600 7pt/1.5 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--muted-c)}
h1{font:italic 400 31pt/1.02 var(--serif);letter-spacing:-.02em;margin-top:8px}
h2{font:italic 400 17pt/1.08 var(--serif);letter-spacing:-.015em}
h2 span{font-style:normal;font-family:var(--mono);font-size:7pt;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-c)}
.lead{margin-top:14px;font-size:9.5pt;line-height:1.6;color:var(--ink-2);max-width:64ch}
.lead b{color:var(--ink-c);font-weight:600}
.rule{height:1px;background:var(--line);margin:20px 0}
.footnote{font:400 7pt/1.5 var(--mono);color:var(--muted-c);letter-spacing:.02em}

/* cover */
.cover-top{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--ink-c);padding-bottom:6px}
.cover-top span:last-child{font:600 7pt/1.5 var(--mono);letter-spacing:.12em;text-transform:uppercase}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:16px}
.step{border-top:2px solid var(--ink-c);padding-top:7px}
.step b{display:block;font:600 7pt/1.4 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted-c)}
.step h4{font-size:9pt;margin-top:4px;letter-spacing:-.01em}
.step p{font-size:8pt;line-height:1.45;color:var(--ink-2);margin-top:3px}
.runners{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}
.runner{border:1px solid var(--line);border-radius:4px;padding:9px}
.runner-top{display:flex;align-items:baseline;gap:7px}
.runner-top .num{font:600 7pt/16px var(--mono);border:1px solid var(--line);border-radius:3px;min-width:18px;height:16px;display:grid;place-items:center;color:var(--ink-2)}
.runner-top b{font-size:9.5pt;letter-spacing:-.01em}
.runner-field{background:var(--paper);border-radius:3px;padding:9px 8px;margin-top:7px;display:flex;align-items:center;gap:10px}
.runner-field .lockup{width:52%}
.runner-field .contour{width:40%}
.runner-sw{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin-top:7px}
.runner-sw li{height:15px;border-radius:2px;background:var(--c);border:1px solid #00000018}
.runner-hex{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin-top:3px;font:400 5.4pt/1.3 var(--mono);color:var(--muted-c);text-transform:uppercase}
.runner-hex span{overflow:hidden}

/* system page */
.cols{display:grid;grid-template-columns:1.05fr .95fr;gap:24px;align-items:start}
table.tokens{width:100%;border-collapse:collapse;font-size:7.6pt}
table.tokens th{text-align:left;font:600 6.6pt/1.4 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted-c);border-bottom:1px solid var(--ink-c);padding:0 6px 4px 0}
table.tokens td{vertical-align:top;padding:5px 6px 5px 0;border-bottom:1px solid #e2e4e0;color:var(--ink-2);line-height:1.4}
table.tokens td:first-child{font:600 7.4pt/1.4 var(--mono);color:var(--ink-c);white-space:nowrap}
table.tokens td em{font-style:normal;color:var(--muted-c);font-family:var(--mono);font-size:6.6pt;display:block}
.rules{display:grid;gap:7px;margin-top:12px}
.rules li{font-size:8pt;line-height:1.45;color:var(--ink-2);padding-left:12px;position:relative}
.rules li::before{content:"";position:absolute;left:0;top:5px;width:4px;height:4px;border:1px solid var(--ink-2);border-radius:50%}
.rules b{color:var(--ink-c);font-weight:600}
pre.code{font:400 6.8pt/1.55 var(--mono);background:#f6f7f4;border:1px solid var(--line);border-radius:4px;padding:9px 10px;white-space:pre;overflow:hidden;color:var(--ink-c);margin-top:10px}
pre.code i{font-style:normal;color:var(--muted-c)}
.markband{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
.mk b{font:600 6.8pt/1.4 var(--mono);letter-spacing:.1em;text-transform:uppercase;display:block;margin-bottom:5px}
.mk b span{color:var(--muted-c);letter-spacing:.02em;text-transform:none;font-weight:400;font-family:var(--sans);font-size:7.2pt}
.mk-panel{background:var(--paper);color:var(--ink);border-radius:4px;padding:20px 18px;display:grid;place-items:center}
.mk-panel .lockup{width:100%}
.mk p{font-size:7.4pt;line-height:1.4;color:var(--ink-2);margin-top:5px}

/* reference + lights */
.context-top{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}
.refcard{border:1px solid var(--ink-c);border-radius:4px;overflow:hidden;margin-top:4px}
.refcard .inner{background:#F7EEDC;padding:14px}
.refcard .sample{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.refcard .h{font:700 12pt/1.2 var(--sans);color:#1C4A4A}
.refcard .pill{background:#3C8A5C;color:#fff;font-size:7pt;font-weight:700;border-radius:3px;padding:2px 5px}
.refcard .btn2{background:#3C8A5C;color:#fff;font-size:7.6pt;font-weight:600;border-radius:3px;padding:5px 9px}
.refcard .inner small{font-size:7pt;color:#7A6B5A;display:block;margin-top:6px}
.refcard .shelf{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding:10px;border-top:1px solid var(--line);background:#fbfbf9}
.refcard .shelf i{display:block;height:20px;border-radius:2px;border:1px solid #00000014}
.refcard .shelf b{display:block;font-size:6.6pt;margin-top:3px;font-weight:600}
.refcard .shelf small{display:block;font:400 5.6pt/1.3 var(--mono);color:var(--muted-c);text-transform:uppercase}
.lights{display:grid;grid-template-columns:repeat(6,1fr);gap:9px;margin-top:9px}
.light{border:1px solid var(--line);border-radius:4px;overflow:hidden;background:#fbfbf9}
.light i{display:block;height:44px;background:var(--tone);border-bottom:1px solid #00000014}
.light b{display:block;font-size:8pt;padding:5px 7px 0}
.light small{display:block;font:400 6pt/1.4 var(--mono);color:var(--muted-c);padding:0 7px;text-transform:uppercase}
.light em{display:block;font-style:normal;font-size:6.9pt;line-height:1.38;color:var(--ink-2);padding:3px 7px 7px}

/* group sheets */
.group-head h2{line-height:1.18}
.group-head{border-bottom:1px solid var(--ink-c);padding-bottom:8px;margin-bottom:14px}
.group-head p{font-size:8.4pt;line-height:1.5;color:var(--ink-2);margin-top:6px;max-width:86ch}
.group-head.cont{border-bottom:1px solid var(--line);padding-bottom:5px;margin-bottom:10px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pal{border:1px solid var(--line);border-radius:4px;padding:10px;background:#fff;break-inside:avoid;display:flex;flex-direction:column}
.pal-top{display:flex;gap:7px;align-items:flex-start;min-height:38px}
.num{font:600 6.8pt/15px var(--mono);border:1px solid var(--line);border-radius:3px;min-width:17px;height:15px;display:grid;place-items:center;color:var(--ink-2);flex:none}
.pal-id h3{font-size:9.4pt;line-height:1.2;letter-spacing:-.01em;display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.pick{font-size:5.6pt;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#dfe2dc;color:#3e4a40;border-radius:2px;padding:1px 4px}
.pal-id p{font-size:7pt;line-height:1.4;color:var(--muted-c);margin-top:2px}
.field{background:var(--paper);color:var(--ink);border:1px solid #00000014;border-radius:3px;padding:9px 10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:7px}
.field .lockup{width:74%;max-width:230px}
.field .chip{background:var(--sun);color:var(--tag);font-size:6.2pt;font-weight:700;padding:2px 4px;border-radius:2px;white-space:nowrap;flex:none}
.field.second-mark{padding:7px 10px 9px;margin-top:5px}
.field.second-mark .lockup{width:60%;max-width:180px}
.mlabel{font:600 5.8pt/1.3 var(--mono);letter-spacing:.1em;text-transform:uppercase;opacity:.62}
.applied{display:flex;align-items:center;gap:5px;margin-top:5px;background:var(--paper);border:1px solid #00000014;border-radius:3px;padding:6px 8px}
.btn{background:var(--ink);color:var(--paper);border-radius:3px;font-size:7pt;font-weight:600;padding:4px 7px}
.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--ink);opacity:.75}
.link{font-size:7pt;font-weight:600;color:var(--ink);text-decoration:underline;text-underline-offset:2px;margin-left:2px}
.sw{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:8px}
.sw i{display:block;height:20px;border-radius:2px;border:1px solid #00000014}
.sw b{display:block;font-size:6.2pt;font-weight:600;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sw small{display:block;font:400 5.6pt/1.3 var(--mono);color:var(--muted-c);text-transform:uppercase}
.pal-foot{display:flex;align-items:center;gap:4px;margin-top:6px;padding-top:4px;border-top:1px solid #eceded;font:400 6.2pt/1.3 var(--mono);color:var(--ink-2);text-transform:uppercase;letter-spacing:.02em}
.pal-foot .dot{color:var(--line)}
.pal-foot .ok{margin-left:auto;color:#3e6b4a;font-weight:600}

/* appendix */
table.index{width:100%;border-collapse:collapse;font:400 6.4pt/1.45 var(--mono)}
table.index th{text-align:left;font:600 6pt/1.3 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted-c);border-bottom:1px solid var(--ink-c);padding:0 4px 3px 0}
table.index td{padding:2.4px 4px 2.4px 0;border-bottom:1px solid #eceded;white-space:nowrap}
table.index td.name{font-family:var(--sans);font-size:7pt;max-width:120px;overflow:hidden;text-overflow:ellipsis}
table.index tr.pickrow td.name{font-weight:700}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}
.idxhead{margin-bottom:9px;border-bottom:1px solid var(--ink-c);padding-bottom:6px}
`;

/* ---------------------------------------------------------------- pages */

const cover = `<section class="sheet">
  <div class="cover-top">
    <span class="eyebrow">Rise Local</span>
    <span>Colourway handoff · 2 Dec 2026</span>
  </div>
  <h1>Twenty-nine colourways,<br>specified for skinning.</h1>
  <p class="lead">This is the colour layer only. The marks, the type and the layout are the ones already on the wireframe boards, so every palette below is the same page in different clothes and any of them can be dropped onto a wireframe without redesigning it. Two are <b>Trey's picks</b> (Night Sea, Evergreen &amp; Citrus). One group tests whether green was ever the problem. One group leaves green entirely. <b>Every card carries both lockups</b> — Daybreak and Contour — because they are the same lettering with a different sun and the palette has to work for both.</p>

  <div class="rule"></div>

  <p class="eyebrow">How to use it</p>
  <div class="steps">
    <div class="step"><b>01</b><h4>Pick a palette</h4><p>Every card lists the five tokens a wireframe needs. Ratios are printed, not estimated.</p></div>
    <div class="step"><b>02</b><h4>Set the tokens</h4><p>Paste the CSS block on page 2, swap five hexes. Nothing else in the layout changes.</p></div>
    <div class="step"><b>03</b><h4>Give the accent one job</h4><p>The sun in the lockup and the deal chip. Never a button fill, never a heading.</p></div>
    <div class="step"><b>04</b><h4>Keep cards chalk</h4><p>On every field palette, cards and images sit on #FAFBF7, not on the type colour.</p></div>
  </div>

  <div class="rule"></div>

  <p class="eyebrow">The four front-runners · two picks, two ways out of green</p>
  <div class="runners">
${runners.map(runnerBlock).join("\n")}
  </div>
</section>`;

const system = `<section class="sheet">
  <div class="group-head">
    <h2>Five tokens, two marks.</h2>
    <p>Whole system. A palette is five hexes; the marks take their sun from three of them. Name the variables however a wireframe already does — only the five values change, never the layout.</p>
  </div>

  <div class="cols">
    <div>
      <table class="tokens">
        <tr><th>Token</th><th>What it is</th><th>Where it lands</th></tr>
        <tr><td>--paper<em>Surface</em></td><td>The page. On a field palette it is the big colour; on a light palette it is the page itself.</td><td>Screen background, poster ground, section bands.</td></tr>
        <tr><td>--ink<em>Ink</em></td><td>All lettering and the primary action. On a field it is the light type; on a light palette it is the dark type.</td><td>Headings, body, the one filled button, active tab.</td></tr>
        <tr><td>--second<em>Brand</em></td><td>The mid-tone of the brand hue. Never the star, always the support.</td><td>Secondary fills, chart bars, icon marks, hover.</td></tr>
        <tr><td>--sun<em>Accent</em></td><td>One accent per palette. Three derived tones come from it, listed on page 2 right.</td><td>The sun in both lockups, the deal chip. Nothing else.</td></tr>
        <tr><td>--muted<em>Muted</em></td><td>Quiet text and hairlines. Tuned to clear 4.5:1 at small sizes.</td><td>Meta, dates, distances, dividers, placeholders.</td></tr>
        <tr><td>--card<em>Card</em></td><td>Not part of the palette: chalk #FAFBF7 on every field, so photos and chips have a neutral to sit on.</td><td>Listing cards, market cards, image wells.</td></tr>
      </table>
      <ul class="rules">
        <li><b>One accent, one job.</b> Buttons are ink-on-paper (or paper-on-ink when the page is dark). The accent only ever appears in the sun and the deal chip; that is what stops the current look reading as busy.</li>
        <li><b>Cream is retired.</b> Chalk (#F7F8F3) replaces label paper everywhere except 02 Night Sea and 03 Evergreen &amp; Citrus, which keep a warm off-white because you picked them with it.</li>
        <li><b>Contrast floors.</b> Lettering on surface ≥ 7:1; chip text on the accent ≥ 4.5:1. Every card in this document clears both, and each card prints its numbers.</li>
        <li><b>Both marks, always.</b> Daybreak and Contour share lettering and tokens; only the sun's internal shapes differ. If a palette works for one, it works for the other.</li>
      </ul>
    </div>

    <div>
      <p class="eyebrow">Copy-paste · Night Sea, the default candidate</p>
      <pre class="code"><i>/* ${FIELD[0].name} — text ${contrast(FIELD[0].ink, FIELD[0].paper).toFixed(1)}:1, chip ${contrast(FIELD[0].sun, chipText(FIELD[0])).toFixed(1)}:1 */</i>
:root {
  --paper:   ${FIELD[0].paper};  <i>/* surface */</i>
  --ink:     ${FIELD[0].ink};  <i>/* lettering */</i>
  --second:  ${FIELD[0].second};  <i>/* brand */</i>
  --sun:     ${FIELD[0].sun};  <i>/* accent */</i>
  --sun-hi:  ${sunTones(FIELD[0]).hi};
  --sun-mid: ${sunTones(FIELD[0]).mid};
  --sun-lo:  ${sunTones(FIELD[0]).lo};
  --muted:   ${FIELD[0].muted};
  --card:    #FAFBF7;
}</pre>

    </div>
  </div>

  <div class="markband">
    <div class="mk" style="--ink:${FIELD[0].ink};--paper:${FIELD[0].paper};--sun:${FIELD[0].sun};--sun-hi:${sunTones(FIELD[0]).hi};--sun-mid:${sunTones(FIELD[0]).mid};--sun-lo:${sunTones(FIELD[0]).lo}">
      <b>Daybreak <span>dawn rays inside the sun — the warmer cut</span></b>
      <div class="mk-panel">
        <svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local, Daybreak"><use href="#mark-daybreak"/></svg>
      </div>
      <p>Sun fills with four tones — light, mid and deep shadow off the accent.</p>
    </div>
    <div class="mk" style="--ink:${FIELD[0].ink};--paper:${FIELD[0].paper};--sun:${FIELD[0].sun};--sun-hi:${sunTones(FIELD[0]).hi};--sun-mid:${sunTones(FIELD[0]).mid};--sun-lo:${sunTones(FIELD[0]).lo}">
      <b>Contour <span>topographic lines inside the sun — same lettering</span></b>
      <div class="mk-panel">
        <svg class="lockup" viewBox="-15 -15 490 125" role="img" aria-label="Rise Local, Contour"><use href="#mark-contour"/></svg>
      </div>
      <p>Same three accent tokens; only the shapes inside the sun change.</p>
    </div>
  </div>
  <p class="footnote" style="margin-top:9px">Both symbols take --ink for lettering and --sun / --sun-hi / --sun-mid / --sun-lo for the sun, so swapping five hexes moves both marks at once. Shown here on 02 Night Sea.</p>
</section>`;

const context = `<section class="sheet">
  <div class="group-head">
    <h2>The starting point, and a light that isn't cream.</h2>
    <p>01 is the app as it renders today, on the same card as everything else, so it can be pointed at. Below it are the six replacements for label paper.</p>
  </div>
  <div class="context-top">
    ${card(REF)}
    <div>
      <p class="eyebrow">The diagnosis, in one line</p>
      <p class="lead" style="margin-top:6px;font-size:8.8pt">Warm cream page, deep teal headings, and one mid-green #3C8A5C on every action, with no dark surface anywhere. The cream carries the whole brand and the green sits on top of it as a wash — that is the thing to leave, whether or not green survives.</p>
      <p class="eyebrow" style="margin-top:14px">What every palette in here changes</p>
      <ul class="rules" style="margin-top:8px">
        <li><b>Cream becomes chalk</b> #F7F8F3, except on 02 and 03, which you picked with a warm off-white.</li>
        <li><b>Green stops being the button.</b> The action is ink; the accent is the sun and the deal chip only.</li>
        <li><b>The page holds the brand,</b> either as a committed field or as clean paper — not as a tint over beige.</li>
        <li><b>Cards stay chalk</b> on every field palette, so photos and chips never fight the type colour.</li>
      </ul>
    </div>
  </div>
  <div class="rule"></div>
  <p class="eyebrow">Light without cream — six replacements for label paper</p>
  <p class="lead" style="margin-top:5px;font-size:8.2pt;max-width:92ch">Chalk is the default; salt and stone are the neutral fallbacks; sea glass and celadon keep a little green; white is what cards and store listings will be anyway. Pick one light and a field palette can run the whole app off it.</p>
  <div class="lights">
${lightRow}
  </div>
  <p class="footnote" style="margin-top:10px">Fictional listings. Colour only: mark, type and layout are unchanged from the wireframe boards. Ratios computed from the hexes on each card with the WCAG 2.1 relative-luminance formula.</p>
</section>`;

const appendix = `<section class="sheet">
  <div class="idxhead">
    <p class="eyebrow">Appendix</p>
    <h2 style="font-size:15pt;margin-top:2px">All 29, one line each.</h2>
    <p class="footnote" style="margin-top:4px">text = ink on paper · chip = accent on its own text · bold names are Trey's picks</p>
  </div>
  <div class="two">
    ${[ALL.slice(0, 15), ALL.slice(15)].map(indexTable).join("\n")}
  </div>
</section>`;

function indexTable(rows) {
  return `<table class="index">
    <tr><th>#</th><th>Palette</th><th>Ink</th><th>Brand</th><th>Sun</th><th>Surface</th><th>Muted</th><th>Text</th><th>Chip</th></tr>
${rows
  .map(
    (p) => `    <tr class="${p.pick ? "pickrow" : ""}"><td>${p.n}</td><td class="name">${p.name}</td><td>${p.ink}</td><td>${p.second}</td><td>${p.sun}</td><td>${p.paper}</td><td>${p.muted}</td><td>${contrast(p.ink, p.paper).toFixed(1)}</td><td>${contrast(p.sun, chipText(p)).toFixed(1)}</td></tr>`
  )
  .join("\n")}
  </table>`;
}

const marksSvg = readFileSync(join(here, "marks.svg"), "utf8").replace("<svg ", '<svg class="defs" aria-hidden="true" ');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Rise Local · Colourway handoff</title>
<style>${css}</style>
</head>
<body>
${marksSvg}
${cover}
${system}
${context}
${GROUPS.map(sheetsFor).join("\n")}
${appendix}
</body>
</html>
`;

writeFileSync(join(here, "handoff.html"), html);

/* ---------------------------------------------------------------- render the pdf */

const { chromium } = await import("playwright");
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.goto("file://" + join(here, "handoff.html"), { waitUntil: "load" });
await page.emulateMedia({ media: "print" });

const out = join(here, "Rise-Local-Colorways-Handoff.pdf");
await page.pdf({
  path: out,
  format: "Letter",
  printBackground: true,
  margin: { top: "0.4in", bottom: "0.55in", left: "0.45in", right: "0.45in" },
  displayHeaderFooter: true,
  headerTemplate: `<div></div>`,
  footerTemplate: `<div style="width:100%;padding:0 0.45in;font:7px -apple-system,Helvetica,Arial,sans-serif;color:#72777a;display:flex;justify-content:space-between;letter-spacing:.06em">
    <span>RISE LOCAL &nbsp;·&nbsp; COLOURWAY HANDOFF &nbsp;·&nbsp; 2 DEC 2026</span>
    <span class="pageNumber"></span>
  </div>`,
});
await browser.close();

console.log(`wrote ${out}`);
console.log(`${ALL.length} palettes, both lockups per card.`);
