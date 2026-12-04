const root = document.documentElement;
const piece = (id) => document.getElementById("tpl-" + id).content.cloneNode(true);

const SECTION = {
  discover: "discover",
  markets: "market",
  market: "market",
  deals: "deals",
  deal: "deals",
  business: "discover",
  redeem: "deals",
  profile: "profile",
  pass: "profile",
};

for (const button of document.querySelectorAll("button[data-device]")) {
  button.addEventListener("click", () => {
    root.dataset.device = button.dataset.device;
    for (const peer of document.querySelectorAll("button[data-device]")) {
      peer.setAttribute("aria-pressed", String(peer === button));
    }
  });
}

for (const screen of document.querySelectorAll(".screen")) {
  const trail = [screen.dataset.start || "discover"];

  function render(moveFocus = false) {
    const key = trail[trail.length - 1];
    const body = document.createElement("div");
    body.className = "body";

    if (key !== "discover") {
      const back = document.createElement("button");
      back.className = "back";
      back.dataset.go = "back";
      back.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-back"/></svg>Back';
      body.append(back);
    }

    body.append(piece(key));

    const active = SECTION[key] || "discover";
    const top = piece("top");
    const tabs = piece("tabs");
    for (const nav of [top, tabs]) {
      for (const tab of nav.querySelectorAll("[data-tab]")) {
        if (tab.dataset.tab === active) tab.setAttribute("aria-current", "page");
        else tab.removeAttribute("aria-current");
      }
    }

    screen.replaceChildren(top, body, tabs);
    screen.dataset.page = key;
    body.scrollTop = 0;

    if (moveFocus) {
      const heading = body.querySelector("h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
  }

  screen.addEventListener("click", (event) => {
    const control = event.target.closest("[data-go]");
    if (!control) return;
    const next = control.dataset.go;
    if (next === "back") {
      if (trail.length < 2) return;
      trail.pop();
    } else if (next !== trail[trail.length - 1]) {
      trail.push(next);
    } else {
      return;
    }
    render(true);
  });

  render();
}

/* ------------------------------------------------------------------ *
 * Review views: Breakdown (all nine screens) / Mobile test / Web test.
 * Test views show one live screen at a time, at phone or desk width.
 * Deep link: ?view=mobile-test&device=phone
 * ------------------------------------------------------------------ */
const params = new URLSearchParams(location.search);

const linkedDevice = params.get("device");
if (linkedDevice) root.dataset.device = linkedDevice;
const linkedView = params.get("view");
if (linkedView) root.dataset.view = linkedView;
const linkedSkin = params.get("skin");
if (linkedSkin) root.dataset.skin = linkedSkin;
if (linkedDevice === "desktop") {
  const page = document.createElement("style");
  page.textContent = "@media print { @page { size: 11in 8.5in; margin: 10mm } }";
  document.head.append(page);
}

for (const button of document.querySelectorAll("button[data-device]")) {
  button.setAttribute("aria-pressed", String(button.dataset.device === root.dataset.device));
}

if (params.get("chrome") === "0") document.body.classList.add("no-chrome");

const studies = [...document.querySelectorAll(".journey .study")];
let current = 0;

const pager = document.createElement("nav");
pager.className = "pager";
pager.setAttribute("aria-label", "Screens in this walkthrough");
pager.innerHTML =
  '<button class="pager-step" data-step="-1" aria-label="Previous screen">\u2039</button>' +
  '<div class="pager-dots"></div>' +
  '<button class="pager-step" data-step="1" aria-label="Next screen">\u203a</button>';

const dots = pager.querySelector(".pager-dots");
for (const [index, study] of studies.entries()) {
  const dot = document.createElement("button");
  dot.dataset.index = String(index);
  dot.textContent = `${study.querySelector(".num").textContent.trim()} ${study.querySelector("h2").textContent.trim()}`;
  dots.append(dot);
}

document.querySelector(".journey").after(pager);

function showStudy(next) {
  current = Math.max(0, Math.min(studies.length - 1, next));
  for (const [index, study] of studies.entries()) {
    study.classList.toggle("is-current", index === current);
  }
  for (const dot of dots.children) {
    dot.setAttribute("aria-pressed", String(Number(dot.dataset.index) === current));
  }
  dots.children[current].scrollIntoView({ block: "nearest", inline: "center" });
}

function applyDevice(next) {
  root.dataset.device = next;
  for (const peer of document.querySelectorAll("button[data-device]")) {
    peer.setAttribute("aria-pressed", String(peer.dataset.device === next));
  }
}

function setView(next) {
  root.dataset.view = next;
  document.body.classList.toggle("test-mode", next !== "breakdown");

  for (const button of document.querySelectorAll("button[data-view]")) {
    button.setAttribute("aria-pressed", String(button.dataset.view === next));
  }

  if (next === "mobile-test") applyDevice("phone");
  if (next === "web-test") applyDevice("desktop");
  if (next !== "breakdown") showStudy(current);
}

for (const button of document.querySelectorAll("button[data-view]")) {
  button.addEventListener("click", () => setView(button.dataset.view));
}

pager.addEventListener("click", (event) => {
  const step = event.target.closest("[data-step]");
  const dot = event.target.closest("[data-index]");
  if (step) showStudy(current + Number(step.dataset.step));
  else if (dot) showStudy(Number(dot.dataset.index));
});

addEventListener("keydown", (event) => {
  if (root.dataset.view === "breakdown") return;
  if (event.key === "ArrowRight") showStudy(current + 1);
  if (event.key === "ArrowLeft") showStudy(current - 1);
});

showStudy(0);
setView(root.dataset.view || "breakdown");

/* ------------------------------------------------------------------ *
 * Colour: the five palettes still in play, painted on these screens.
 * The review chrome stays black and white, so only the frames change.
 * Deep link: ?palette=night-sea
 * ------------------------------------------------------------------ */
const PALETTES = {
  structure: { surface: "#ffffff", ink: "#1b1d1f", brand: "#4b4f52", sun: "#1b1d1f", muted: "#72777a", card: "#ffffff", cardInk: "#1b1d1f", edge: "#dfe1e0" },
  evergreen: { surface: "#143a2c", ink: "#f2f7f7", brand: "#3f6b4e", sun: "#d6c34f", muted: "#9faf9e", card: "#fbfbf7", cardInk: "#0f2b21" },
  "sea-island": { surface: "#f7faf9", ink: "#1b4a44", brand: "#2f7a6e", sun: "#d8a25c", muted: "#6d7a72", card: "#ffffff", cardInk: "#16332f", edge: "#dfe7e2" },
  /* Sea Island with Evergreen's forest green in the place of its teal: same
     pale field, white cards and sand accent, only the ink moves. */
  "island-pine": { surface: "#f7faf9", ink: "#143a2c", brand: "#3f6b4e", sun: "#d8a25c", muted: "#6d7a72", card: "#ffffff", cardInk: "#0f2b21", edge: "#dfe7e2" },
  "night-sea": { surface: "#10343a", ink: "#f2f7f7", brand: "#2e6b6b", sun: "#d8a25c", muted: "#a9b0a9", card: "#fbfbf7", cardInk: "#0c272c" },
  "pelican-ink": { surface: "#0b2f2e", ink: "#f7f8f3", brand: "#3a7370", sun: "#d9664a", muted: "#a4b0ad", card: "#fbfbf7", cardInk: "#08211f" },
  "basil-brick": { surface: "#fbfcfa", ink: "#1e3b24", brand: "#4c7a54", sun: "#b4553b", muted: "#6b7466", card: "#ffffff", cardInk: "#1e3b24", edge: "#dfe2d7" },
};

const PALETTE_VARS = [
  "--paper", "--ink", "--ink-2", "--muted", "--line", "--line-soft", "--wash", "--wash-2",
  "--solid", "--solid-ink", "--solid-hover", "--accent", "--accent-ink", "--hatch-line",
];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (parts) =>
  "#" + parts.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
/* t = 0 is the first colour, t = 1 the second */
const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return hex(x.map((n, i) => n + (y[i] - n) * t));
};
const lum = (h) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = rgb(h);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

function paintPalette(id) {
  const key = PALETTES[id] ? id : "structure";
  const p = PALETTES[key];
  root.dataset.palette = key;

  const paints = {
    "--paper": p.surface,
    "--ink": p.ink,
    "--ink-2": mix(p.ink, p.surface, 0.22),
    "--muted": p.muted,
    "--line": mix(p.ink, p.surface, 0.78),
    "--line-soft": mix(p.ink, p.surface, 0.88),
    "--wash": mix(p.ink, p.surface, 0.94),
    "--wash-2": mix(p.ink, p.surface, 0.88),
    "--solid": p.ink,
    "--solid-ink": p.surface,
    "--solid-hover": mix(p.ink, p.surface, 0.14),
    "--accent": p.sun,
    "--accent-ink": lum(p.sun) > 0.42 ? "#141414" : "#ffffff",
    "--hatch-line": `rgba(${rgb(p.ink).join(",")}, 0.09)`,
  };

  /* the chalk card the detail pages are built on: a light listing surface
     that keeps its own ink, so a card reads the same in every palette */
  const cards = {
    "--card": p.card,
    "--card-ink": p.cardInk,
    "--card-ink-2": mix(p.cardInk, p.card, 0.16),
    "--card-muted": mix(p.cardInk, p.card, 0.44),
    "--card-line": mix(p.cardInk, p.card, 0.85),
    "--card-line-soft": mix(p.cardInk, p.card, 0.92),
    "--card-wash": mix(p.cardInk, p.card, 0.94),
    "--card-edge": p.edge || mix(p.cardInk, p.card, 0.9),
  };
  const vars = { ...paints, ...cards };

  for (const screen of document.querySelectorAll(".screen")) {
    for (const [name, value] of Object.entries(vars)) {
      if (key === "structure") screen.style.removeProperty(name);
      else screen.style.setProperty(name, value);
    }
  }

  for (const button of document.querySelectorAll("button[data-palette]")) {
    button.setAttribute("aria-pressed", String(button.dataset.palette === key));
  }
}

for (const button of document.querySelectorAll("button[data-palette]")) {
  button.addEventListener("click", () => paintPalette(button.dataset.palette));
}

paintPalette(params.get("palette") || root.dataset.palette || "structure");


/* ------------------------------------------------------------------ *
 * Type: four settings on the same nine screens, none of them a decision.
 * The review chrome stays in the sans, so only the frames change.
 * Deep link: ?type=georgia|charter|cinzel
 * ------------------------------------------------------------------ */
const TYPES = ["neutral", "georgia", "charter", "cinzel"];

function setType(id) {
  const key = TYPES.includes(id) ? id : "neutral";
  root.dataset.type = key;
  for (const button of document.querySelectorAll("button[data-type]")) {
    button.setAttribute("aria-pressed", String(button.dataset.type === key));
  }
}

for (const button of document.querySelectorAll("button[data-type]")) {
  button.addEventListener("click", () => setType(button.dataset.type));
}

setType(params.get("type") || root.dataset.type || "neutral");
