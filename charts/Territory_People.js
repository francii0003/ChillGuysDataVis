const WORLD_ATLAS_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const CASES = [
  {
    isoN3: "484",
    country: "Mexico",
    region: "Querétaro",
    pillar: "land",
    pillarLabel: "LAND",
    headline: "Industrial clustering in a water-scarce valley",
    summary:
      "In Querétaro, rapid data-center expansion has hit rural and Indigenous communities already facing acute water scarcity. Beyond water extraction, residents face diesel fumes and noise from backup generators, rising land, housing, and electricity costs, strained grids, and growing electronic waste.",
    sourceLabel: "Rohde & Peña, Heinrich Böll Foundation (2025)",
    sourceUrl: "https://eu.boell.org/en/2025/11/10/ai-wants-our-water"
  },
  {
    isoN3: "858",
    country: "Uruguay",
    region: "Canelones / Montevideo",
    pillar: "water",
    pillarLabel: "WATER",
    headline: "Freshwater permits during a 70-year drought",
    summary:
      "During Uruguay's worst drought in 70 years (2023), reservoirs ran dry and public utilities pumped brackish water from the Río de la Plata estuary—forcing families to boil salty tap water—while authorities approved freshwater withdrawal permits for a proposed Google facility, sparking mass protests.",
    sourceLabel: "Rohde & Peña, Heinrich Böll Foundation (2025)",
    sourceUrl: "https://eu.boell.org/en/2025/11/10/ai-wants-our-water"
  },
  {
    isoN3: "152",
    country: "Chile",
    region: "Cerrillos & Quilicura (Santiago)",
    pillar: "water",
    pillarLabel: "WATER",
    headline: "7.6 million liters/day vs. community water supply",
    summary:
      "In drought-prone Cerrillos, a proposed Google data center was projected to consume 7.6 million liters of water per day—roughly the entire community's annual use. Mobilization by local group MOSACAT forced a cooling redesign and new environmental review.",
    sourceLabel: "Rohde & Peña, Heinrich Böll Foundation (2025)",
    sourceUrl: "https://eu.boell.org/en/2025/11/10/ai-wants-our-water"
  },
  {
    isoN3: "356",
    country: "India",
    region: "Agricultural belts",
    pillar: "land",
    pillarLabel: "LAND",
    headline: "Farmland pressure and opaque land acquisition",
    summary:
      "Investigations in 2026 documented farmers opposing large hyperscale data-center projects over pressure to give up farmland, opaque land-acquisition processes, and waste/resource concerns in areas where data centers lack a dedicated environmental impact category.",
    sourceLabel: "Rest of World / Greenpeace International (2026)",
    sourceUrl: "https://www.greenpeace.org/international/story/87482/ai-tech-resisting-data-centre/"
  },
  {
    isoN3: "528",
    country: "Netherlands",
    region: "Hollands Kroon & Zeewolde",
    pillar: "land",
    pillarLabel: "LAND",
    headline: "Farmland defense and national hyperscale limits",
    summary:
      "Farmers and local residents challenged hyperscale campuses over prime agricultural land, nitrogen permits, and disproportionate grid draw—helping halt Meta's Zeewolde project and leading to national rules restricting new hyperscale sites to two designated municipalities.",
    sourceLabel: "WIRED / Greenpeace International (2023–2026)",
    sourceUrl: "https://www.greenpeace.org/international/story/87482/ai-tech-resisting-data-centre/"
  },
  {
    isoN3: "724",
    country: "Spain",
    region: "Aragón",
    pillar: "water",
    pillarLabel: "WATER",
    headline: "Fast-track permits in a drought-exposed region",
    summary:
      "Under Aragón's Project of General Interest (PIGA) framework, large data-center campuses receive fast-track planning, tax breaks, and land-expropriation support—fueling intense debate over water availability and grid capacity in one of Europe's driest regions.",
    sourceLabel: "Greenpeace International (2026)",
    sourceUrl: "https://www.greenpeace.org/international/story/87482/ai-tech-resisting-data-centre/"
  },
  {
    isoN3: "380",
    country: "Italy",
    region: "Milan & Northern Italy",
    pillar: "land",
    pillarLabel: "LAND",
    headline: "Multi-hundred-MW grid strain and centralized approvals",
    summary:
      "Concentrated around Milan and Lombardy, hyperscale campuses draw 100–200 MW each, with Terna reporting grid connection requests exceeding 500 MW, as much as an entire urban district. To speed up investments, Decree-Law No. 21/2026 introduced a centralized single-authorization process (via Regions or the Environment Ministry), narrowing local municipal and resident say over peri-urban and agricultural land consumption, cooling water, backup-generator noise, and electromagnetic fields.",
    sourceLabel: "Terna Lightbox (2025) & Decree-Law No. 21/2026",
    sourceUrl: "https://lightbox.terna.it/en/insight/data-center-trasmission-grid"
  },
  {
    isoN3: "076",
    country: "Brazil",
    region: "National & coastal hubs",
    pillar: "communities",
    pillarLabel: "COMMUNITIES",
    headline: "Centralized deals and tax incentives",
    summary:
      "Data-center agreements have frequently been negotiated directly with national ministries using generous tax breaks, bypassing local authorities while delivering few permanent local jobs and sidelining domestic tech ecosystems.",
    sourceLabel: "Rohde & Peña, Heinrich Böll Foundation (2025)",
    sourceUrl: "https://eu.boell.org/en/2025/11/10/ai-wants-our-water"
  },
  {
    isoN3: "710",
    country: "South Africa",
    region: "Cape Town & national grid basins",
    pillar: "communities",
    pillarLabel: "COMMUNITIES",
    headline: "Overlapping water/grid stress and top-down approvals",
    summary:
      "Alongside national-level negotiations that bypass local bodies, local disputes—such as in Cape Town—highlight water and electricity constraints, limited disclosure on pipelines, and planning rules that still treat hyperscale facilities like ordinary warehouses.",
    sourceLabel: "Rohde & Peña (2025) / The Continent & Publica (2026)",
    sourceUrl: "https://apublica.org/2026/09/cape-town-is-approving-data-centres-but-its-rules-still-treat-them-like-warehouses/"
  },
  {
    isoN3: "372",
    country: "Ireland",
    region: "Dublin & County Kildare",
    pillar: "communities",
    pillarLabel: "COMMUNITIES",
    headline: "Grid share reaching 23% nationally and half of Dublin",
    summary:
      "Rapid data-center growth has pushed electricity demand to 23% of Ireland's grid and roughly half of Dublin's power use, sparking resident pushback over household electricity costs, grid bottlenecks, and projects proposed close to housing.",
    sourceLabel: "The Guardian / CSO & Verdantix (2026)",
    sourceUrl: "https://www.theguardian.com/world/2026/dec/11/ireland-expensive-household-electricity-europe-datacentres"
  },
  {
    isoN3: "250",
    country: "France",
    region: "Étrechet & 30+ local sites",
    pillar: "communities",
    pillarLabel: "COMMUNITIES",
    headline: "Municipal pushback and local resignations",
    summary:
      "More than thirty data-center projects across France faced legal challenges or local opposition over land use, electricity demand, and noise—including in Étrechet, where the mayor and four local officials resigned in protest against a proposed campus.",
    sourceLabel: "La Tribune / Greenpeace International (2026)",
    sourceUrl: "https://www.greenpeace.org/international/story/87482/ai-tech-resisting-data-centre/"
  },
  {
    isoN3: "608",
    country: "Philippines",
    region: "New Clark City",
    pillar: "communities",
    pillarLabel: "COMMUNITIES",
    headline: "Farmers and Indigenous groups resist resource grab",
    summary:
      "Farmers and Indigenous Peoples protested a planned 1,620-hectare technology and semiconductor hub tied to AI supply chains, warning against land displacement and heavy water and power extraction.",
    sourceLabel: "Greenpeace International (2026)",
    sourceUrl: "https://www.greenpeace.org/international/story/87482/ai-tech-resisting-data-centre/"
  },
  {
    isoN3: "840",
    country: "United States",
    region: "Arizona, Wisconsin, Indiana & nationwide",
    pillar: "communities",
    pillarLabel: "COMMUNITIES",
    headline: "Bipartisan local pushback over bills, water, and land",
    summary:
      "Across dozens of US states, residents and town councils have shelved or delayed major proposals—from Tucson (Arizona) to Caledonia (Wisconsin)—citing utility bill hikes, water strain, noise, and public subsidies for hyperscalers.",
    sourceLabel: "Greenpeace International (2026)",
    sourceUrl: "https://www.greenpeace.org/international/story/87482/ai-tech-resisting-data-centre/"
  }
];

export const section = `<section class="chart-section" id="Territory_People" aria-labelledby="Territory_People-title">
      <div class="container">
        <h2 id="Territory_People-title">Beyond the numbers: land, water, and communities</h2>
        <p class="chart-lede">So far, we have only looked at the numbers. Behind the rapid expansion of data centers and their resource consumption, three pillars bear the real risk: <strong>our land</strong>, <strong>our water</strong>, and <strong>our people</strong>.</p>
        <figure class="figure">
          <div class="territory_people-grid" role="list" aria-label="Local impacts on land, water, and communities">
            <article class="territory_people-card" role="listitem">
              <div class="territory_people-card-head">
                <span class="territory_people-icon territory_people-icon-land" aria-hidden="true"><svg class="tp-badge" viewBox="0 0 100 100" width="28" height="28" aria-hidden="true"><rect width="100" height="100" fill="#a9703a"/><path d="M0 62C25 45 50 70 100 50V100H0Z" fill="#5a3818"/><path d="M0 80C30 68 60 90 100 74V100H0Z" fill="#3b240f"/></svg></span>
                <span class="territory_people-tag">LAND</span>
              </div>
              <h3 class="territory_people-title">More than server halls</h3>
              <p class="territory_people-body">Clustering facilities strains local grids, drives up land and housing costs, and adds diesel generator noise, emissions, and e-waste, as seen in <strong>Querétaro, Mexico</strong>.</p>
            </article>

            <article class="territory_people-card" role="listitem">
              <div class="territory_people-card-head">
                <span class="territory_people-icon territory_people-icon-water" aria-hidden="true"><svg class="tp-badge" viewBox="0 0 100 100" width="28" height="28" aria-hidden="true"><rect width="100" height="100" fill="#14708a"/><path d="M10 52q10-8 20 0t20 0 20 0 20 0M10 70q10-8 20 0t20 0 20 0 20 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/><path d="M50 12S34 32 34 42a16 16 0 0 0 32 0C66 32 50 12 50 12Z" fill="#fff"/></svg></span>
                <span class="territory_people-tag">WATER</span>
              </div>
              <h3 class="territory_people-title">Cooling vs. daily needs</h3>
              <p class="territory_people-body">In drought-hit regions like <strong>Uruguay</strong> and <strong>Cerrillos, Chile</strong>, freshwater permits for cooling towers have clashed directly with household water supply.</p>
            </article>

            <article class="territory_people-card" role="listitem">
              <div class="territory_people-card-head">
                <span class="territory_people-icon territory_people-icon-voice" aria-hidden="true"><svg class="tp-badge" viewBox="0 0 100 100" width="28" height="28" aria-hidden="true"><rect width="100" height="100" fill="#f2cf5b"/><circle cx="35" cy="40" r="6" fill="#12452f"/><circle cx="65" cy="40" r="6" fill="#12452f"/><path d="M26 58q24 28 48 0" fill="none" stroke="#12452f" stroke-width="6" stroke-linecap="round"/></svg></span>
                <span class="territory_people-tag">COMMUNITIES</span>
              </div>
              <h3 class="territory_people-title">Unequal say, unequal risk</h3>
              <p class="territory_people-body">Tax breaks and top-down deals often bypass local residents, leaving communities to fight for transparency while AI's economic gains concentrate elsewhere.</p>
            </article>
          </div>

          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Closing perspective.</strong> Sustainable AI concerns about local consent, water limits, and fair distribution.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Source:</strong> Rohde &amp; Peña, <em>"AI wants our water"</em>, Heinrich Böll Foundation</span>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes<span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                <strong>Reference:</strong> Friederike Rohde &amp; Paz Peña, <em>"AI wants our water"</em>, Heinrich-Böll-Stiftung European Union / Project Syndicate, 10 November 2025 (<a href="https://eu.boell.org/en/2025/11/10/ai-wants-our-water" target="_blank" rel="noopener">eu.boell.org</a>), based on the Heinrich Böll Foundation's <em>Water Atlas</em> (including case studies from Uruguay, Cerrillos in Chile, Querétaro in Mexico, Brazil, and South Africa, plus Greenpeace projections of global data-center water demand rising from 239B liters in 2024 to 664B liters/year by 2030).
              </p>
            </details>
          </figcaption>
        </figure>

        <figure class="figure territory_people-explorer-figure">
          <div class="chart-frame" id="chart-Territory_Map">
            <p class="chart-placeholder">Loading case map…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Case Explorer.</strong> Click a highlighted country on the map to inspect local conflicts.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span class="notes-toggle">Notes &amp; Sources <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                <strong>Sources:</strong> Rohde &amp; Peña, <em>"AI wants our water"</em>, Heinrich-Böll-Stiftung EU / Project Syndicate (Nov 2025); Greenpeace International, <em>"Why people across the world are resisting AI data centres"</em> (Nov 2026); Terna Lightbox on data-center grid connections in Italy (Aug 2025) and Italian permitting/energy decree analyses (2026); The Guardian / CSO on Irish data-center electricity share (2026); The Continent / Publica on Cape Town data-center approvals and grid/water stress (Sept 2026).
              </p>
            </details>
          </figcaption>
        </figure>
      </div>
    </section>`;

let atlasPromise = null;
function loadAtlas() {
  if (!atlasPromise) atlasPromise = d3.json(WORLD_ATLAS_URL);
  return atlasPromise;
}

const BADGES = {land:`<svg class="tp-badge" viewBox="0 0 100 100" width="20" height="20" aria-hidden="true"><rect width="100" height="100" fill="#a9703a"/><path d="M0 62C25 45 50 70 100 50V100H0Z" fill="#5a3818"/><path d="M0 80C30 68 60 90 100 74V100H0Z" fill="#3b240f"/></svg>`,water:`<svg class="tp-badge" viewBox="0 0 100 100" width="20" height="20" aria-hidden="true"><rect width="100" height="100" fill="#14708a"/><path d="M10 52q10-8 20 0t20 0 20 0 20 0M10 70q10-8 20 0t20 0 20 0 20 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/><path d="M50 12S34 32 34 42a16 16 0 0 0 32 0C66 32 50 12 50 12Z" fill="#fff"/></svg>`,communities:`<svg class="tp-badge" viewBox="0 0 100 100" width="20" height="20" aria-hidden="true"><rect width="100" height="100" fill="#f2cf5b"/><circle cx="35" cy="40" r="6" fill="#12452f"/><circle cx="65" cy="40" r="6" fill="#12452f"/><path d="M26 58q24 28 48 0" fill="none" stroke="#12452f" stroke-width="6" stroke-linecap="round"/></svg>`};
const PILLAR_COLORS = {
  land: "#a9703a",
  water: "#14708a",
  communities: "#e0a526"
};

export async function render(sectionRoot) {
  const host = sectionRoot && sectionRoot.querySelector
    ? (sectionRoot.querySelector("#chart-Territory_Map") || sectionRoot)
    : document.querySelector("#chart-Territory_Map");

  if (!host) return;

  const worldTopo = await loadAtlas();
  const worldCountries = topojson.feature(worldTopo, worldTopo.objects.countries);
  worldCountries.features = worldCountries.features.filter(f => String(f.id) !== "010");

  const caseByIso = new Map(CASES.map(c => [c.isoN3, c]));

  let activePillar = "all";
  let selectedIso = "484";

  host.innerHTML = "";
  const root = d3.select(host);

  const hud = root.append("div").attr("class", "territory_people-top-bar");

  const filterGroup = hud.append("div")
    .attr("class", "m8-view-switch")
    .attr("role", "group")
    .attr("aria-label", "Filter cases by pillar");

  const filters = [
    { id: "all", label: `All cases (${CASES.length})` },
    { id: "land", label: "Land" },
    { id: "water", label: "Water" },
    { id: "communities", label: "Communities" }
  ];

  const filterBtns = new Map();
  filters.forEach(f => {
    const btn = filterGroup.append("button")
      .attr("type", "button")
      .attr("class", f.id === activePillar ? "m8-mode-btn is-active" : "m8-mode-btn")
      .html(
        f.id === "all"
          ? f.label
          : `${BADGES[f.id]}${f.label}`
      )
      .on("click", () => {
        if (activePillar === f.id) return;
        activePillar = f.id;
        const cur = caseByIso.get(selectedIso);
        if (activePillar !== "all" && (!cur || cur.pillar !== activePillar)) {
          const firstMatch = CASES.find(c => c.pillar === activePillar);
          if (firstMatch) selectedIso = firstMatch.isoN3;
        }
        updateView();
      });
    filterBtns.set(f.id, btn);
  });

  const split = root.append("div").attr("class", "territory_people-split");
  const mapCol = split.append("div").attr("class", "territory_people-map-col");
  const detailCol = split.append("aside")
    .attr("class", "territory_people-detail-card")
    .attr("aria-live", "polite");

  const width = 620;
  const height = 430;

  const svg = mapCol.append("svg")
    .attr("class", "m8-svg territory_people-svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("role", "img")
    .attr("aria-label", "Interactive world map highlighting local data center conflicts");

  const projection = d3.geoNaturalEarth1()
    .fitExtent([[8, 10], [width - 8, height - 10]], worldCountries);
  const path = d3.geoPath(projection);

  const mapG = svg.append("g");

  const countriesSel = mapG.append("g")
    .selectAll("path")
    .data(worldCountries.features)
    .join("path")
    .attr("d", path)
    .attr("class", f => (caseByIso.has(String(f.id)) ? "territory_people-country is-case" : "territory_people-country is-bg"))
    .on("click", (event, f) => {
      const c = caseByIso.get(String(f.id));
      if (!c) return;
      selectedIso = c.isoN3;
      updateView();
    });

  const dotsSel = mapG.append("g")
    .selectAll("circle")
    .data(worldCountries.features.filter(f => caseByIso.has(String(f.id))))
    .join("circle")
    .attr("class", "territory_people-pin")
    .attr("cx", f => path.centroid(f)[0])
    .attr("cy", f => path.centroid(f)[1])
    .attr("r", 4.2)
    .on("click", (event, f) => {
      const c = caseByIso.get(String(f.id));
      if (!c) return;
      selectedIso = c.isoN3;
      updateView();
    });

  function renderDetailPanel(c) {
    if (!c) {
      detailCol.html(`<p class="territory_people-detail-empty">Select a country from the dropdown or map.</p>`);
      return;
    }

    const col = PILLAR_COLORS[c.pillar] || "#475569";
    const visibleCases = activePillar === "all"
      ? CASES
      : CASES.filter(item => item.pillar === activePillar);

    const optionsHtml = visibleCases
      .map(
        item =>
          `<option value="${item.isoN3}" ${item.isoN3 === c.isoN3 ? "selected" : ""}>${item.country} (${item.pillarLabel})</option>`
      )
      .join("");

    detailCol.html(`
      <div class="territory_people-detail-top">
        <span class="territory_people-detail-badge" style="background:${col}18; color:${col}; border-color:${col}44;">
          ${BADGES[c.pillar]}${c.pillarLabel}
        </span>
        <span class="territory_people-detail-region">${c.region}</span>
      </div>
      <h3 class="territory_people-detail-country">${c.country}</h3>
      <p class="territory_people-detail-headline">${c.headline}</p>
      <p class="territory_people-detail-text">${c.summary}</p>
      <p class="territory_people-detail-source">Source: <a href="${c.sourceUrl}" target="_blank" rel="noopener">${c.sourceLabel}</a></p>
      <div class="territory_people-picker-row">
        <label class="territory_people-picker-label" for="territory_people-country-select">Choose a country</label>
        <select id="territory_people-country-select" class="territory_people-select">${optionsHtml}</select>
      </div>
    `);

    detailCol.select("#territory_people-country-select").on("change", function () {
      selectedIso = this.value;
      updateView();
    });
  }

  function updateView() {
    filterBtns.forEach((btn, id) => {
      btn.classed("is-active", id === activePillar);
    });

    countriesSel
      .attr("fill", f => {
        const c = caseByIso.get(String(f.id));
        if (!c) return "#eef2f6";
        const dimmed = activePillar !== "all" && c.pillar !== activePillar;
        if (dimmed) return "#e2e8f0";
        return PILLAR_COLORS[c.pillar];
      })
      .attr("fill-opacity", f => {
        const c = caseByIso.get(String(f.id));
        if (!c) return 1;
        if (activePillar !== "all" && c.pillar !== activePillar) return 0.45;
        return c.isoN3 === selectedIso ? 1 : 0.68;
      })
      .classed("is-selected", f => String(f.id) === selectedIso);

    dotsSel
      .attr("fill", f => {
        const c = caseByIso.get(String(f.id));
        return PILLAR_COLORS[c.pillar];
      })
      .attr("opacity", f => {
        const c = caseByIso.get(String(f.id));
        if (activePillar !== "all" && c.pillar !== activePillar) return 0.25;
        return 1;
      })
      .attr("r", f => (String(f.id) === selectedIso ? 5.8 : 3.8));

    renderDetailPanel(caseByIso.get(selectedIso));
  }

  updateView();
}