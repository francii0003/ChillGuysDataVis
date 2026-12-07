const SUGGESTION_LIMIT = 7;
const SEARCH_PLACEHOLDER = "Search cities (e.g. Miami)";

export const FEATURED_CITIES = ["Miami", "Seattle", "Fargo", "New-York-City"];
const FEATURED_STYLES = [
  { color: "#ad4e00", symbol: "M0,-4.3A4.3,4.3 0 1,1 0,4.3A4.3,4.3 0 1,1 0,-4.3Z" },
  { color: "#00689b", symbol: "M-3.8,-3.8H3.8V3.8H-3.8Z" },
  { color: "#077f70", symbol: "M0,-5.2L4.8,3.8H-4.8Z" },
  { color: "#be123c", symbol: "M0,-5.2L4.8,0L0,5.2L-4.8,0Z" }
];
const COMPARISON_STYLES = [
  { color: "#8f397b", symbol: "M0,-5.4L1.5,-1.7L5.1,-1.6L2.4,0.8L3.2,4.6L0,2.6L-3.2,4.6L-2.4,0.8L-5.1,-1.6L-1.5,-1.7Z" },
  { color: "#2d6b32", symbol: "M-1.7,-5H1.7V-1.7H5V1.7H1.7V5H-1.7V1.7H-5V-1.7H-1.7Z" },
  { color: "#746000", symbol: "M0,-5L4.4,-2.5V2.5L0,5L-4.4,2.5V-2.5Z" },
  { color: "#262626", symbol: "M-4.7,-2.8L-2.8,-4.7L0,-1.9L2.8,-4.7L4.7,-2.8L1.9,0L4.7,2.8L2.8,4.7L0,1.9L-2.8,4.7L-4.7,2.8L-1.9,0Z" }
];
const LIMIT = COMPARISON_STYLES.length;

const selected = new Map();
const listeners = new Map();
let comparing = false;

function notify() {
  for (const listener of listeners.values()) listener();
}

function addCity(city) {
  if (selected.has(city) || selected.size >= LIMIT) return;
  const usedStyles = new Set(selected.values());
  const style = COMPARISON_STYLES.find(value => !usedStyles.has(value));
  selected.set(city, style);
  notify();
}

export function cityLabel(city) {
  return city.replaceAll("-", " ");
}

function normalize(text) {
  return text.toLowerCase().replace(/[-\s]+/g, " ").trim();
}

export function createCityControls(hud, { allCities, featuredCities, id, onChange }) {
  const featuredStyle = d3.scaleOrdinal().domain(featuredCities).range(FEATURED_STYLES);
  let suggestionsOpen = false;
  let activeIndex = -1;
  let matches = [];

  const modeGroup = hud.append("div").attr("class", "wue-city-modes")
    .attr("role", "group").attr("aria-label", "City view");

  const modeButtons = modeGroup.selectAll("button").data([false, true]).join("button")
    .attr("type", "button")
    .attr("class", "fig13-btn")
    .text(custom => custom ? "Compare cities" : "Featured cities")
    .on("click", (_, custom) => {
      if (comparing !== custom) {
        comparing = custom;
        notify();
      }
      if (custom) input.node().focus({ preventScroll: true });
    });

  const form = hud.append("form").attr("class", "wue-city-search-form").attr("role", "search")
    .attr("aria-label", "Add cities to the comparison");

  const search = form.append("div").attr("class", "wue-city-search");
  const input = search.append("input")
    .attr("class", "wue-city-input")
    .attr("type", "search")
    .attr("autocomplete", "off")
    .attr("placeholder", SEARCH_PLACEHOLDER)
    .attr("role", "combobox")
    .attr("aria-label", "Search cities")
    .attr("aria-autocomplete", "list")
    .attr("aria-controls", `${id}-suggestions`)
    .attr("aria-describedby", `${id}-count`);

  const popup = search.append("div").attr("class", "wue-city-suggestions");
  const results = popup.append("ul").attr("id", `${id}-suggestions`)
    .attr("role", "listbox").attr("aria-label", "Matching cities");
  const noMatches = popup.append("p").attr("role", "status").text("No matching cities");

  const add = form.append("button").attr("type", "submit")
    .attr("class", "fig13-btn wue-city-add").text("Add");
  const count = form.append("span").attr("id", `${id}-count`).attr("class", "wue-city-count")
    .attr("role", "status");

  function candidate() {
    const query = normalize(input.property("value"));
    if (!query) return undefined;
    return matches.find(city => normalize(city) === query)
      ?? (matches.length === 1 ? matches[0] : undefined);
  }

  function updateSearch() {
    const query = normalize(input.property("value"));
    const full = selected.size >= LIMIT;
    matches = full ? [] : allCities.filter(city => !selected.has(city) && normalize(city).includes(query));
    const visible = matches.slice(0, SUGGESTION_LIMIT);
    if (activeIndex >= visible.length) activeIndex = -1;
    const show = suggestionsOpen && Boolean(query) && !full && comparing;
    const optionId = index => `${id}-suggestion-${index}`;

    input.attr("aria-expanded", String(show && visible.length > 0))
      .attr("aria-activedescendant", show && activeIndex >= 0 ? optionId(activeIndex) : null)
      .attr("placeholder", full ? "Remove a city to add another" : SEARCH_PLACEHOLDER);
    popup.property("hidden", !show);
    results.selectAll("li").data(visible, city => city).join("li")
      .attr("role", "option")
      .attr("id", (_, index) => optionId(index))
      .attr("aria-selected", (_, index) => String(index === activeIndex))
      .text(cityLabel)
      .on("pointerdown", event => event.preventDefault())
      .on("click", (_, city) => {
        input.property("value", cityLabel(city));
        closeSuggestions();
      });
    noMatches.property("hidden", visible.length > 0);
    add.property("disabled", full || !candidate());
  }

  function closeSuggestions() {
    suggestionsOpen = false;
    activeIndex = -1;
    updateSearch();
  }

  input.on("focus input", () => {
    suggestionsOpen = true;
    activeIndex = -1;
    updateSearch();
  }).on("blur", closeSuggestions).on("keydown", event => {
    if (event.key === "Escape" && suggestionsOpen) {
      event.preventDefault();
      closeSuggestions();
    }

    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && matches.length && input.property("value").trim()) {
      event.preventDefault();
      suggestionsOpen = true;
      const last = Math.min(matches.length, SUGGESTION_LIMIT) - 1;
      activeIndex = event.key === "ArrowDown" ? Math.min(last, activeIndex + 1)
        : activeIndex < 0 ? last : Math.max(0, activeIndex - 1);
      updateSearch();
    }

    if (event.key === "Enter" && activeIndex >= 0 && suggestionsOpen) {
      event.preventDefault();
      input.property("value", cityLabel(matches[activeIndex]));
      closeSuggestions();
    }
  });

  form.on("submit", event => {
    event.preventDefault();
    const city = candidate();
    if (!city || selected.size >= LIMIT) return;
    input.property("value", "");
    closeSuggestions();
    addCity(city);
    input.node().focus({ preventScroll: true });
  });

  function updateControls() {
    modeButtons.attr("aria-pressed", custom => String(custom === comparing));
    form.property("hidden", !comparing);
    count.text(`${selected.size}/${LIMIT}`).attr("aria-label", `${selected.size} of ${LIMIT} cities selected`);
    updateSearch();
  }

  listeners.set(hud.node().parentNode, () => {
    updateControls();
    onChange();
  });
  updateControls();

  function cityStyle(city) {
    return comparing ? selected.get(city) : featuredStyle(city);
  }

  return {
    selection() {
      const cities = comparing ? [...selected.keys()].filter(city => allCities.includes(city)) : featuredCities;
      return { cities, style: cityStyle };
    },
    decorateLegend(items, cityFor) {
      items.append("svg")
        .attr("class", "wue-legend-symbol")
        .attr("viewBox", "-6 -6 12 12")
        .attr("aria-hidden", "true")
        .append("path")
        .attr("d", row => cityStyle(cityFor(row)).symbol)
        .attr("fill", row => cityStyle(cityFor(row)).color);
      items.append("span").text(row => cityLabel(cityFor(row)));
      if (!comparing) return;
      items.classed("wue-city-chip", true).append("button")
        .attr("class", "wue-city-remove")
        .attr("type", "button")
        .attr("aria-label", row => `Remove ${cityLabel(cityFor(row))}`)
        .text("×")
        .on("click", (_, row) => {
          if (selected.delete(cityFor(row))) notify();
          input.node().focus({ preventScroll: true });
        });
    },
    showEmptyState(stage) {
      if (comparing && selected.size === 0) {
        stage.append("p").attr("class", "wue-compare-empty").append("span")
          .text("Search for a city to start comparing.");
      }
    }
  };
}
