/* Colour for the layout studies. Same six palettes as the app board, and the
   same rule: the field carries the surface, a chalk card carries the content.
   Deep link: ?palette=night-sea */

const root = document.documentElement;

const PALETTES = {
  structure: { surface: "#ffffff", ink: "#1b1d1f", muted: "#72777a", sun: "#1b1d1f", card: "#ffffff", cardInk: "#1b1d1f", edge: "#d8dada" },
  evergreen: { surface: "#143a2c", ink: "#f2f7f7", muted: "#9faf9e", sun: "#d8a25c", card: "#fbfbf7", cardInk: "#0f2b21" },
  "sea-island": { surface: "#eff2ee", ink: "#1b4a44", muted: "#6d7a72", sun: "#b4793a", card: "#ffffff", cardInk: "#16332f" },
  "island-pine": { surface: "#eff2ee", ink: "#143a2c", muted: "#6d7a72", sun: "#b4793a", card: "#ffffff", cardInk: "#0f2b21" },
  "night-sea": { surface: "#10343a", ink: "#f2f7f7", muted: "#a9b0a9", sun: "#d8a25c", card: "#fbfbf7", cardInk: "#0c272c" },
  "pelican-ink": { surface: "#0b2f2e", ink: "#f7f8f3", muted: "#a4b0ad", sun: "#d9664a", card: "#fbfbf7", cardInk: "#08211f" },
  "civic-cobalt": { surface: "#16295c", ink: "#f3f4f1", muted: "#9fa8bc", sun: "#d9a441", card: "#fbfbf7", cardInk: "#101f45" },
  "basil-brick": { surface: "#fbfcfa", ink: "#1e3b24", muted: "#6b7466", sun: "#b4553b", card: "#ffffff", cardInk: "#1e3b24", edge: "#dfe2d7" },
};

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (parts) => "#" + parts.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
/* t = 0 is the first colour, t = 1 the second */
const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return toHex(x.map((n, i) => n + (y[i] - n) * t));
};
const lum = (h) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = rgb(h);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

function paint(id) {
  const key = PALETTES[id] ? id : "night-sea";
  const p = PALETTES[key];
  root.dataset.palette = key;

  const vars = {
    "--paper": p.surface,
    "--ink": p.ink,
    "--ink-2": mix(p.ink, p.surface, 0.2),
    "--muted": p.muted,
    "--line": mix(p.ink, p.surface, 0.76),
    "--line-soft": mix(p.ink, p.surface, 0.87),
    "--wash": mix(p.ink, p.surface, 0.93),
    "--solid": p.ink,
    "--solid-ink": p.surface,
    "--accent": p.sun,
    "--accent-ink": lum(p.sun) > 0.42 ? "#141414" : "#ffffff",
    "--hatch-line": `rgba(${rgb(p.ink).join(",")}, 0.1)`,
    "--card": p.card,
    "--card-ink": p.cardInk,
    "--card-ink-2": mix(p.cardInk, p.card, 0.16),
    "--card-muted": mix(p.cardInk, p.card, 0.44),
    "--card-line": mix(p.cardInk, p.card, 0.85),
    "--card-line-soft": mix(p.cardInk, p.card, 0.92),
    "--card-wash": mix(p.cardInk, p.card, 0.94),
    "--card-edge": p.edge || mix(p.cardInk, p.card, 0.9),
  };

  for (const phone of document.querySelectorAll(".phone")) {
    for (const [name, value] of Object.entries(vars)) phone.style.setProperty(name, value);
  }

  for (const button of document.querySelectorAll("button[data-palette]")) {
    button.setAttribute("aria-pressed", String(button.dataset.palette === key));
  }

  const url = new URL(location.href);
  url.searchParams.set("palette", key);
  history.replaceState(null, "", url);
}

for (const button of document.querySelectorAll("button[data-palette]")) {
  button.addEventListener("click", () => paint(button.dataset.palette));
}

const linked = new URLSearchParams(location.search).get("palette");
paint(linked || root.dataset.palette || "night-sea");
