// Layout check for handoff.html: page fit, both lockups present, and page shots for review.
import { chromium } from "playwright";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
await page.goto("file://" + join(here, "handoff.html"), { waitUntil: "load" });
await page.emulateMedia({ media: "print" });

const report = await page.evaluate(() => {
  const limit = 960; // 11in minus 0.4in top and 0.55in bottom margins, at 96dpi
  const sheets = [...document.querySelectorAll(".sheet")].map((s, i) => ({
    i: i + 1,
    h: Math.round(s.getBoundingClientRect().height),
    title: (s.querySelector("h1,h2")?.textContent || "").slice(0, 40),
    cards: s.querySelectorAll(".pal").length,
  }));
  const uses = [...document.querySelectorAll("use")].map((u) => u.getAttribute("href"));
  return {
    sheets,
    cardCount: document.querySelectorAll(".pal").length,
    daybreak: uses.filter((h) => h === "#mark-daybreak").length,
    contour: uses.filter((h) => h === "#mark-contour").length,
    symbols: [...document.querySelectorAll("symbol")].map((s) => s.id),
    overflow: sheets.filter((s) => s.h > limit + 2),
  };
});
console.log(JSON.stringify(report, null, 1));

const shots = [1, 2, 3, 5, 8, 12];
for (const n of shots) {
  const el = page.locator(".sheet").nth(n - 1);
  if (await el.count()) await el.screenshot({ path: `/tmp/handoff-p${n}.png` });
}
await browser.close();
