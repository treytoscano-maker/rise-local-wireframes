const root = document.documentElement;
const fragment = (id) => document.getElementById(id).content.cloneNode(true);

for (const key of ["device", "choice"]) {
  const buttons = [...document.querySelectorAll("button[data-" + key + "]")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      root.dataset[key] = button.dataset[key];
      for (const peer of buttons) peer.setAttribute("aria-pressed", String(peer === button));
    });
  }
}

for (const screen of document.querySelectorAll(".screen")) {
  const history = ["home"];
  function render(moveFocus = false) {
    const page = history.at(-1);
    const body = document.createElement("div");
    body.className = "page-body";
    if (page !== "home") {
      const back = document.createElement("button");
      back.className = "back";
      back.dataset.go = "back";
      back.textContent = "← Back";
      body.append(back);
    }
    body.append(fragment(page === "home" ? screen.dataset.home + "-home" : page + "-view"));
    const nav = fragment("bottom-nav");
    const section = {home:"home", market:"markets", markets:"markets", deal:"deals", deals:"deals"}[page];
    nav.querySelector('[data-go="' + section + '"]').setAttribute("aria-current", "page");
    screen.replaceChildren(fragment("masthead"), body, nav);
    screen.dataset.page = page;
    if (moveFocus) {
      const title = body.querySelector("h3");
      title.tabIndex = -1;
      title.focus({preventScroll:true});
      if (screen.getBoundingClientRect().top < 0) screen.scrollIntoView({block:"start"});
    }
  }
  screen.addEventListener("click", (event) => {
    const control = event.target.closest("[data-go]");
    if (!control) return;
    const next = control.dataset.go;
    if (next === history.at(-1)) return;
    if (next === "back") history.pop();
    else if (next === "home") history.splice(1);
    else history.push(next);
    render(true);
  });
  render();
}
