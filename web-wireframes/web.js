const root = document.documentElement;
const clone = (id) => document.getElementById("tpl-" + id).content.cloneNode(true);

const PATHS = {
  home: "riselocal.co/fort-myers",
  markets: "riselocal.co/fort-myers/markets",
  market: "riselocal.co/fort-myers/markets/courtyard-saturday-market",
  deals: "riselocal.co/fort-myers/deals",
  deal: "riselocal.co/fort-myers/deals/half-price-glazing-night",
  business: "riselocal.co/fort-myers/businesses/calusa-clay-studio",
  redeem: "riselocal.co/redeem/7qf-4k2",
  pass: "riselocal.co/pass",
  profile: "riselocal.co/account",
  businesses: "riselocal.co/for-businesses",
};

/* Which header item stays current for each page. Home has no current item. */
const NAV = {
  markets: "markets",
  market: "markets",
  deals: "deals",
  deal: "deals",
  business: "deals",
  redeem: "deals",
  pass: "pass",
  profile: "account",
  businesses: "businesses",
};

/* One base only. Deep link: ?view=test opens the walkthrough. */
const params = new URLSearchParams(location.search);

/* View: Board lays all ten out together; Web test steps through the same ten in a
   single frame, one page at a time, so a page can be read end to end. */
const studies = [...document.querySelectorAll(".study")];
const testBar = document.querySelector(".test-bar");
let testAt = 0;

function showTest(index, moveTo) {
  if (!testBar || !studies.length) return;
  testAt = Math.max(0, Math.min(studies.length - 1, index));
  const study = studies[testAt];

  for (const peer of studies) peer.classList.toggle("is-current", peer === study);
  for (const step of testBar.querySelectorAll("[data-test-index]")) {
    step.setAttribute("aria-pressed", String(Number(step.dataset.testIndex) === testAt));
  }

  const heading = study.querySelector(".caption h2");
  const question = study.querySelector(".caption p");
  testBar.querySelector("#test-num").textContent = study.querySelector(".num").textContent;
  testBar.querySelector("#test-name").textContent = heading ? heading.textContent : "";
  testBar.querySelector("#test-sub").textContent = question ? question.textContent : "";
  testBar.querySelector("[data-test='prev']").disabled = testAt === 0;
  testBar.querySelector("[data-test='next']").disabled = testAt === studies.length - 1;

  /* a page stepped into always starts at its own top */
  const site = study.querySelector(".site");
  if (site) site.scrollTop = 0;

  if (!moveTo) return;
  const bar = testBar.offsetHeight + 8;
  const top = study.getBoundingClientRect().top;
  if (top < bar || top > innerHeight - 140) scrollTo({ top: scrollY + top - bar, behavior: "auto" });
}

function applyView(next) {
  root.dataset.view = next;
  for (const peer of document.querySelectorAll("button[data-view]")) {
    peer.setAttribute("aria-pressed", String(peer.dataset.view === next));
  }
  if (next === "test") showTest(testAt, false);
}

for (const button of document.querySelectorAll("button[data-view]")) {
  button.addEventListener("click", () => applyView(button.dataset.view));
}

if (testBar) {
  testBar.addEventListener("click", (event) => {
    const step = event.target.closest("[data-test-index]");
    if (step) return showTest(Number(step.dataset.testIndex), true);
    const nav = event.target.closest("[data-test]");
    if (!nav) return;
    showTest(nav.dataset.test === "next" ? testAt + 1 : testAt - 1, true);
  });
}

/* arrow keys step the walkthrough, but never while the frame itself has focus */
addEventListener("keydown", (event) => {
  if (root.dataset.view !== "test" || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  if (event.target.closest(".site")) return;
  event.preventDefault();
  showTest(testAt + (event.key === "ArrowRight" ? 1 : -1), true);
});

applyView(params.get("view") === "test" ? "test" : "board");
showTest(0, false);

function applyWidth(next) {
  root.dataset.width = next;
  for (const peer of document.querySelectorAll("button[data-width]")) {
    peer.setAttribute("aria-pressed", String(peer.dataset.width === next));
  }
  /* every frame starts its page again, so a width change never lands mid-page */
  for (const site of document.querySelectorAll(".site")) site.scrollTop = 0;
}

for (const button of document.querySelectorAll("button[data-width]")) {
  button.addEventListener("click", () => applyWidth(button.dataset.width));
}

for (const frame of document.querySelectorAll(".frame")) {
  const site = frame.querySelector(".site");
  const url = frame.querySelector(".url-text");
  const back = frame.querySelector("[data-chrome='back']");
  const forward = frame.querySelector("[data-chrome='fwd']");

  let trail = [site.dataset.start || "home"];
  let index = 0;
  let ahead = [];

  function render(moveFocus) {
    const key = trail[index];
    if (!PATHS[key]) return;

    const header = clone("header");
    const body = clone(key);
    const footer = clone("footer");
    const current = NAV[key];

    for (const item of header.querySelectorAll("[data-nav]")) {
      if (item.dataset.nav === current) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    }

    /* The account page is drawn signed in, so the header should not offer sign-in there. */
    if (key === "profile") {
      const signin = header.querySelector(".signin");
      if (signin) signin.textContent = "Trey";
    }

    site.replaceChildren(header, body, footer);
    site.dataset.page = key;
    url.textContent = PATHS[key];
    back.disabled = index === 0;
    forward.disabled = ahead.length === 0;
    site.scrollTop = 0;

    if (moveFocus) {
      const heading = site.querySelector("h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
  }

  function go(next) {
    if (!PATHS[next] || next === trail[index]) return;
    trail = trail.slice(0, index + 1);
    trail.push(next);
    index = trail.length - 1;
    ahead = [];
    render(true);
  }

  frame.addEventListener("click", (event) => {
    const menu = event.target.closest("[data-menu]");
    if (menu) {
      const panel = frame.querySelector(".menu-panel");
      if (panel) {
        panel.hidden = !panel.hidden;
        menu.setAttribute("aria-expanded", String(!panel.hidden));
      }
      return;
    }

    const chrome = event.target.closest("[data-chrome]");
    if (chrome) {
      if (chrome.dataset.chrome === "back" && index > 0) {
        ahead.push(trail[index]);
        index -= 1;
        render(false);
      } else if (chrome.dataset.chrome === "fwd" && ahead.length) {
        trail = trail.slice(0, index + 1);
        trail.push(ahead.pop());
        index = trail.length - 1;
        render(false);
      }
      return;
    }

    const link = event.target.closest("[data-page]");
    if (link) go(link.dataset.page);
  });

  render(false);
}

/* browsers restore scroll positions inside scroll containers on reload; start every page at the top */
function resetFrames() {
  for (const site of document.querySelectorAll(".site")) site.scrollTop = 0;
}
addEventListener("pageshow", resetFrames);
addEventListener("load", () => {
  for (const delay of [0, 150, 600]) setTimeout(resetFrames, delay);
});
if (document.fonts) document.fonts.ready.then(() => setTimeout(resetFrames, 80));
addEventListener("resize", resetFrames);

/* ------------------------------------------------------------------ *
 * Type: four settings on the same ten pages, none of them a decision.
 * Deep link: ?type=georgia|charter|cinzel
 * ------------------------------------------------------------------ */
const TYPES = ["neutral", "georgia", "charter", "cinzel"];

function applyType(id) {
  const key = TYPES.includes(id) ? id : "neutral";
  root.dataset.type = key;
  for (const button of document.querySelectorAll("button[data-type]")) {
    button.setAttribute("aria-pressed", String(button.dataset.type === key));
  }
}

for (const button of document.querySelectorAll("button[data-type]")) {
  button.addEventListener("click", () => applyType(button.dataset.type));
}

applyType(params.get("type") || root.dataset.type || "neutral");
