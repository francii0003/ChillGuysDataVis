// Inserts every figure in story order, then draws each one when it gets close to the screen.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    observer.unobserve(entry.target);
    draw(entry.target);
  }
}, { rootMargin: "1200px 0px" });

const modules = new Map();

async function draw(slot) {
  try {
    await modules.get(slot).render?.(slot);
  } catch (error) {
    fail(slot, error);
  }
}

function fail(slot, error) {
  const message = document.createElement("p");
  message.className = "chart-placeholder";
  message.textContent = "This figure could not be loaded. Reload the page to try again.";
  (slot.querySelector(".chart-frame") || slot).prepend(message);
  console.error(slot.dataset.chart, error);
}


// Scrollytelling: the step in the middle of the screen decides what the stage shows.
const FACES = {
  land: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 62C25 45 50 70 100 50V100H0Z" fill="#5a3818"/><path d="M0 80C30 68 60 90 100 74V100H0Z" fill="#3b240f"/><path d="M62 48l12-16 12 16z" fill="#f2cf5b" opacity=".0"/></svg>',
  water: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M10 50q10-8 20 0t20 0 20 0 20 0M10 66q10-8 20 0t20 0 20 0 20 0M10 82q10-8 20 0t20 0 20 0 20 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/><path d="M50 14S34 34 34 44a16 16 0 0 0 32 0C66 34 50 14 50 14Z" fill="#fff" opacity=".9"/></svg>',
  people: '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="35" cy="40" r="6" fill="#12452f"/><circle cx="65" cy="40" r="6" fill="#12452f"/><path d="M26 58q24 28 48 0" fill="none" stroke="#12452f" stroke-width="6" stroke-linecap="round"/></svg>'
};
function paint(stage, spec) {
  const [kind, a, b] = spec.split(":");
  const total = { sq: 95, dot: 902, drop: 7, glass: 10, ring: 3 }[kind];
  const on = +a;
  if (stage.dataset.kind !== kind) {
    stage.dataset.kind = kind;
    stage.className = `stage stage-${kind}`;
    stage.replaceChildren(...Array.from({ length: total }, (_, i) => {
      const unit = document.createElement("i");
      unit.style.transitionDelay = `${Math.min(i * 6, 600)}ms`;
      if (kind === "sq") unit.dataset.k = i < 42 ? "old" : "new";
      if (kind === "dot") unit.dataset.k = i < 355 ? "operating" : i < 472 ? "building" : "planned";
      if (kind === "ring") { const k = ["land", "water", "people"][i]; unit.dataset.k = k; unit.innerHTML = FACES[k]; }
      return unit;
    }));
    stage.offsetWidth; // start from the unlit state so the change animates
  }
  [...stage.children].forEach((unit, i) => unit.classList.toggle("on", i < on));
}

const stepObserver = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) {
    target.classList.toggle("active", isIntersecting);
    if (isIntersecting) paint(target.closest(".scrolly").querySelector(".stage"), target.dataset.show);
  }
}, { rootMargin: "-45% 0px -45% 0px" });
document.querySelectorAll(".scrolly").forEach(s => paint(s.querySelector(".stage"), s.querySelector(".step").dataset.show));
document.querySelectorAll(".step").forEach(step => stepObserver.observe(step));

// Back-to-top button, shown after the hero.
const toTop = document.querySelector(".to-top");
const toggleTop = () => toTop.classList.toggle("visible", window.scrollY > window.innerHeight);
addEventListener("scroll", toggleTop, { passive: true });
toggleTop();

const slots = [...document.querySelectorAll("[data-chart]")];
await Promise.all(slots.map(async slot => {
  try {
    const chart = await import(`../charts/${slot.dataset.chart}.js`);
    slot.innerHTML = chart.section;
    modules.set(slot, chart);
  } catch (error) {
    fail(slot, error);
  }
}));
modules.forEach((_, slot) => observer.observe(slot));
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

// Reading progress bar under the header.
const bar = document.querySelector(".read-progress span");
const updateBar = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
};
addEventListener("scroll", updateBar, { passive: true });
addEventListener("resize", updateBar);
updateBar();

// Small screens: wide charts keep a readable size and scroll sideways inside their frame.
const markWide = root => root.querySelectorAll(".chart-frame svg").forEach(svg => {
  const viewBox = svg.viewBox?.baseVal;
  const width = viewBox?.width || parseFloat(svg.getAttribute("width")) || 0;
  svg.classList.toggle("wide-svg", width >= 600);
});
let pending = false;
const watcher = new MutationObserver(() => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; markWide(document); });
});
document.querySelectorAll(".chart-frame").forEach(frame => watcher.observe(frame, { childList: true, subtree: true }));
markWide(document);
