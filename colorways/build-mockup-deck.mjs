/* Rise Local — colourway deck.
 *
 * One page: the five in use — the four locked directions and the one 60·30·10
 * test — each shown on a small mockup of the Discover screen. Nothing outside
 * those five appears here; the exploration is archived on palette-expansion.html.
 *
 * No marks: the wordmark is plain lettering, nothing inside the o.
 * No cream: the warm off-whites are replaced with ice white.
 *
 *   node build-mockup-deck.mjs   ->  palettes-mockups.html
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(here, p), "utf8");

const ctx = { window: {} };
new Function("window", read("palettes.js"))(ctx.window);

/* the five in use, in the handoff's order: Evergreen & Citrus, Island Pine,
   Deep Pine, Deep Pine on Chalk, then the 60·30·10 test */
const TOP = ["03", "17", "06", "18", "19"];

const all = ctx.window.RISE_PALETTES || [];
const RATIO = ctx.window.RISE_RATIO;
if (all.length < 29) throw new Error("palette data missing");

const picks = TOP.map((n) => all.find((p) => p.n === n)).filter(Boolean);
if (picks.length !== 5) throw new Error("expected the four locked directions and the one test");

const onSun = RATIO.label;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const vars = (p) =>
  `--p:${p.surface};--i:${p.ink};--b:${p.brand};--s:${p.sun};--si:${onSun(p.sun)};--m:${p.muted}`;

/* ---------- the five picks: the app ---------- */

function mock(p) {
  const card = p.field ? "#FAFBF7" : "#FFFFFF";
  const cardInk = p.field ? "#1B1D1F" : p.ink;
  const cardMuted = p.field ? "#6B6F72" : p.muted;
  return `<div class="mock" style="${vars(p)};--c:${card};--ci:${cardInk};--cm:${cardMuted}">
  <div class="mock-top"><b>Rise Local</b><span>Fort Myers</span></div>
  <div class="mock-body">
    <p class="mock-lede">What's on this week</p>
    <div class="mock-card">
      <div class="mock-img"><span class="mock-date"><small>DEC</small>12</span></div>
      <div class="mock-text">
        <span class="mock-kicker">Next market</span>
        <b>Courtyard Saturday Market</b>
        <span class="mock-meta">Sat, Dec 12 · 9 am–1 pm</span>
        <span class="mock-btn">See the market</span>
      </div>
    </div>
    <div class="mock-head"><b>Deals near you</b><span>All deals</span></div>
    <div class="mock-row"><i class="a"></i><span><b>10% off any brewed coffee</b><small>Corner Cup · 0.4 mi</small></span></div>
    <div class="mock-row"><i class="b"></i><span><b>Half-price glazing night</b><small>Calusa Clay Studio · 1.1 mi</small></span><em>Pass</em></div>
  </div>
  <div class="mock-tabs"><span class="on">Discover</span><span>Market</span><span>Deals</span><span>Profile</span></div>
</div>`;
}

const hexRow = (p) =>
  `<ul class="sw">${[p.surface, p.ink, p.brand, p.sun, p.muted]
    .map((h) => `<li><i style="background:${h}"></i><b>${h.toUpperCase()}</b></li>`)
    .join("")}</ul>`;

const pickCard = (p) => `<article class="card">
  ${mock(p)}
  <div class="info">
    <header class="card-head"><span class="num">${p.n}</span><b class="name">${esc(p.name)}</b><span class="tag">${p.n === "19" ? "Test" : "Locked"}</span></header>
    ${hexRow(p)}
    <p class="ratios">TEXT ${RATIO.text(p).toFixed(1)}:1 · CHIP ${RATIO.chip(p).toFixed(1)}:1</p>
  </div>
</article>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Rise Local · Colourways</title>
<style>
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:11in 8.5in;margin:10mm}
html,body{margin:0;background:#fff;color:#1b1d1f;font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",Helvetica,Arial,sans-serif;font-size:8pt}
h1,h2,p,ul{margin:0}
ul{padding:0;list-style:none}
.sheet{break-after:page;page-break-after:always}
.sheet:last-child{break-after:auto;page-break-after:auto}
.num{font:600 6.5pt/15px ui-monospace,SFMono-Regular,Menlo,monospace;border:1px solid #c6c9c4;border-radius:3px;padding:0 5px;color:#4b4f52}
.name{font-size:10.5pt;letter-spacing:-.015em}

/* page 1 — five picks, the app */
.picks{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6mm}
.card{break-inside:avoid;display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
.card-head{display:flex;align-items:baseline;gap:6px;border-bottom:1px solid #1b1d1f;padding-bottom:3px}
.card .name{font-size:9.5pt}
.mock{border:1px solid rgba(0,0,0,.14);border-radius:8px;overflow:hidden;background:var(--p);color:var(--i)}
.mock-top{display:flex;align-items:baseline;gap:5px;padding:5px 8px;border-bottom:1px solid rgba(127,127,127,.28)}
.mock-top b{font-size:9px;letter-spacing:-.04em}
.mock-top span{font-size:7px;opacity:.72}
.mock-body{padding:7px 8px 8px}
.mock-lede{font-size:11px;line-height:1.1;letter-spacing:-.035em;font-weight:700;margin-bottom:6px}
.mock-card{background:var(--c);color:var(--ci);border-radius:4px;overflow:hidden}
.mock-img{position:relative;aspect-ratio:16/8.4;background:url(assets/mock-street.jpg) center 45%/cover no-repeat}
.mock-date{position:absolute;left:6px;top:6px;background:#fff;color:#1b1d1f;border-radius:3px;padding:2px 4px;font-size:9px;font-weight:700;line-height:1;text-align:center}
.mock-date small{display:block;font-size:5px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;color:#6b6f72}
.mock-text{padding:6px 7px 7px}
.mock-kicker{display:block;font-size:5.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--cm);font-weight:600}
.mock-text b{display:block;font-size:10.5px;line-height:1.12;letter-spacing:-.02em;margin-top:2px}
.mock-meta{display:block;font-size:6.5px;color:var(--cm);margin-top:2px}
.mock-btn{display:inline-block;margin-top:6px;background:var(--ci);color:var(--c);border-radius:3px;padding:3px 7px;font-size:6.5px;font-weight:600}
.mock-head{display:flex;justify-content:space-between;align-items:baseline;margin:7px 0 4px;padding-bottom:4px;border-bottom:1px solid rgba(127,127,127,.3)}
.mock-head b{font-size:8.5px;letter-spacing:-.02em}
.mock-head span{font-size:6px;opacity:.75;text-decoration:underline}
.mock-row{display:flex;align-items:center;gap:5px;padding:3px 0;border-bottom:1px solid rgba(127,127,127,.18)}
.mock-row i{width:26px;height:26px;border-radius:3px;flex:none;background-size:cover;background-position:center}
.mock-row i.a{background-image:url(assets/mock-cafe.jpg)}
.mock-row i.b{background-image:url(assets/mock-vendors.jpg);background-position:center 55%}
.mock-row span{min-width:0;flex:1}
.mock-row b{display:block;font-size:7.6px;line-height:1.15;letter-spacing:-.01em}
.mock-row small{display:block;font-size:6.3px;color:var(--cm);margin-top:1px}
.mock-row em{font-style:normal;background:var(--s);color:var(--si);border-radius:2px;padding:1px 4px;font-size:5.6px;font-weight:700}
.mock-tabs{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid rgba(127,127,127,.28);padding:3px 0 4px}
.mock-tabs span{text-align:center;font-size:5.8px;opacity:.62}
.mock-tabs .on{opacity:1;font-weight:700}
.sw{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin-top:6px}
.sw li i{display:block;height:26px;border-radius:2px;border:1px solid rgba(0,0,0,.12)}
.sw li b{display:block;font:600 5.4pt/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;margin-top:3px;letter-spacing:-.02em}

/* the page head */
.deck-head{margin-bottom:6mm}
.deck-head h1{margin:0 0 3px;font-size:18pt;letter-spacing:-.03em;line-height:1.05}
.deck-head p{margin:0;font-size:8pt;line-height:1.4;color:#4b4f52;max-width:9in}
.tag{font:600 6.5pt/15px ui-monospace,SFMono-Regular,Menlo,monospace;border:1px solid #c6c9c4;border-radius:3px;padding:0 5px;color:#4b4f52;text-transform:uppercase;letter-spacing:.08em}
.ratios{margin-top:5px;padding-top:5px;border-top:1px solid #e3e5e5;font:400 5.8pt/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;color:#72777a;letter-spacing:.02em}
</style>
</head>
<body>

<section class="sheet">
  <header class="deck-head">
    <h1>Rise Local · the five colourways</h1>
    <p><b>Four locked directions</b> — Evergreen &amp; Citrus, Island Pine, Deep Pine and Deep Pine on Chalk — and <b>one test</b>: Evergreen 60·30·10. The same Discover screen in each, so they are judged as a product rather than as swatches. Deep Pine and Deep Pine on Chalk carry no yellow; Evergreen keeps the citrus it was locked with. Everything else explored in this review is archived and is not shown here.</p>
  </header>
  <div class="picks">${picks.map(pickCard).join("\n")}</div>
</section>

</body>
</html>`;

fs.writeFileSync(path.join(here, "palettes-mockups.html"), html);
console.log(
  "wrote palettes-mockups.html —",
  picks.length,
  "palettes (four locked directions + one test), one sheet"
);
