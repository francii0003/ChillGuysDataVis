const CSV_PATH = "data/M9_CO2_World.csv";
const WORLD_ATLAS_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export const section = `<section class="chart-section" id="M9_CO2_World" aria-labelledby="M9_CO2_World-title">
      <div class="container">
        <h2 id="M9_CO2_World-title">How much CO₂ does the same prompt emit depending on where it runs?</h2>
        <p class="chart-lede">One median AI text prompt uses about <strong>0.24 Wh</strong> of electricity. How much CO₂ that energy emits depends on the power grid behind the data center: here is the same prompt run, hypothetically, on the average grid of <strong>every country with 2024 data</strong>.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-M9_CO2_World">
            <p class="chart-placeholder">Loading map…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Map 1.</strong> CO₂ emitted by one median AI text prompt (0.24 Wh) on each country.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> Ember; Google, Elsworth et al. (2025)</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                <strong>How it is calculated.</strong> CO₂ per prompt = 0.24 Wh × the country's grid carbon intensity (g CO₂ per kWh generated, 2024). Since 0.24 Wh is 0.00024 kWh, the value in <strong>mg per prompt</strong> is the same number as <strong>kg per million prompts</strong>. The 0.24 Wh figure is Google's measurement for the median Gemini Apps text prompt (May 2025). It includes AI accelerators, host CPU and memory, idle capacity and data-center overhead, so no extra PUE is applied.
                <br><strong>What the map is not.</strong> This is a what-if based on each country's average (location-based) grid. It does not show where Gemini or any other model actually runs. Google's own figure, 0.03 g CO₂e per prompt, is market-based: it accounts for the company's clean-energy purchases and is lower than the world-average grid shown here. Hardware (embodied) emissions are excluded. Long, reasoning, image or video prompts use more energy than the median text prompt.
                <br><strong>Gray regions</strong> have no 2024 grid data in the source (for example, Ukraine, whose latest reported year is 2022) and are left empty rather than estimated.
                <br><strong>Sources.</strong> Grid carbon intensity and low-carbon share: Our World in Data, energy dataset, based on Ember electricity data. <br>Energy per prompt: C. Elsworth et al., <em>Measuring the environmental impact of delivering AI at Google Scale</em>, 2025).
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">20&times;<strong class="takeaway-subfigure">Geographic Carbon Gap</strong></p>
          <p class="takeaway-text">The same 0.24 Wh prompt emits about <strong>8.4 mg of CO₂ on Sweden's grid</strong> and <strong>169 mg on India's</strong>, roughly 20 times more, while the <strong>global average grid</strong> sits at <strong>113 mg</strong>.</p>        </div>
        <div class="chart-text">
          <p><strong>Where the numbers come from:</strong> each country's value comes from multiplying <strong>0.24 Wh</strong> (the electricity used by a median AI text prompt (Elsworth et al., 2025, including accelerators, host hardware and data-center overhead)) by that country's <strong>2024 grid carbon intensity</strong> in g CO₂/kWh (Ember via Our World in Data). On its own, <strong>0.24 Wh</strong> is tiny: roughly the energy of a <strong>12 W LED bulb running for 72 seconds</strong> (or a 60 W bulb for ~14 seconds).</p>
          <p><strong>Why geography flips the impact:</strong> grids built on hydro, nuclear and wind keep emissions very low, as in <strong>Norway</strong> (7.1 mg), <strong>Sweden</strong> (8.4 mg) and <strong>France</strong> (9.7 mg), whereas fossil-heavy grids push them much higher, as in <strong>Poland</strong> (146 mg), <strong>India</strong> (169 mg) and <strong>South Africa</strong> (172 mg), with the <strong>world average at 113 mg</strong>.<br> Because 0.24 Wh is 0.00024 kWh, <strong>mg per prompt equals kg per million prompts</strong> (240 kWh total): one million prompts emit about <strong>8.4 kg of CO₂ in Sweden</strong> (roughly 55–60 km in an average car at ~150 g/km) versus about <strong>169 kg in India</strong> (over 1,100 km).</p>
          <p><strong>Next, the same question for water.</strong> Electricity is only one of the resources behind a prompt: cooling and power generation also consume water. <a href="#M8_gpt3_water">Map 2</a> repeats the exercise, running the same model in different places to see how much water it drinks.</p>
        </div>
      </div>
    </section>`;

let worldAtlasPromise = null;

function loadWorldAtlas() {
  if (!worldAtlasPromise) worldAtlasPromise = d3.json(WORLD_ATLAS_URL);
  return worldAtlasPromise;
}

function fmtMg(v) {
  return v < 10 ? v.toFixed(1) : Math.round(v).toString();
}

function ratioText(r) {
  return r >= 1 ? `${r.toFixed(1)}&times; the` : `${Math.round(r * 100)}% of the`;
}

export async function render(sectionRoot) {
  const host = sectionRoot && sectionRoot.querySelector
    ? (sectionRoot.querySelector("#chart-M9_CO2_World") || sectionRoot)
    : document.querySelector("#chart-M9_CO2_World");

  if (!host) return;

  const [rawRows, worldTopo] = await Promise.all([
    d3.csv(CSV_PATH, d => ({
      country: String(d.country || "").trim(),
      isoA3: String(d.iso_a3 || "").trim(),
      isoN3: d.iso_n3 ? String(d.iso_n3).trim().padStart(3, "0") : "",
      year: +d.year,
      intensity: +d.carbon_intensity_g_kwh,
      lowCarbon: +d.low_carbon_share_pct,
      generation: +d.electricity_generation_twh,
      co2mg: +d.co2_per_prompt_mg,
      ratio: +d.ratio_vs_world
    })),
    loadWorldAtlas()
  ]);

  const worldRow = rawRows.find(d => d.isoA3 === "WLD");
  const countryRows = rawRows.filter(d => d.isoA3 !== "WLD" && Number.isFinite(d.co2mg));
  const byId = new Map(countryRows.filter(d => d.isoN3).map(d => [d.isoN3, d]));

  const minCo2 = d3.min(countryRows, d => d.co2mg) ?? 5.62;
  const maxCo2Scale = 175;
  const minLc = 0;
  const maxLc = 100;

  const worldCountries = topojson.feature(worldTopo, worldTopo.objects.countries);
  worldCountries.features = worldCountries.features.filter(f => String(f.id) !== "010");

  // Interactive state
  let metricMode = "co2"; // "co2" | "lowcarbon"
  let pinnedIso = null;
  let regionsSel = null;

  host.innerHTML = "";
  const root = d3.select(host);

  // HUD aligned with M8
  const hud = root.append("div").attr("class", "m8-hud");

  const metricSwitch = hud.append("div")
    .attr("class", "m8-view-switch")
    .attr("role", "group")
    .attr("aria-label", "Map metric");

  const btnCo2 = metricSwitch.append("button")
    .attr("type", "button")
    .attr("class", "m8-mode-btn is-active")
    .html(`<span class="m9-icon-smoke" aria-hidden="true"></span>CO₂ per prompt (mg)`);

  const btnLc = metricSwitch.append("button")
    .attr("type", "button")
    .attr("class", "m8-mode-btn")
    .html(`<span class="m9-icon-leaf" aria-hidden="true"></span>Low-carbon share (%)`);

  const scopeControls = hud.append("div")
    .attr("class", "m8-pill-group")
    .attr("role", "group")
    .attr("aria-label", "Map view controls");

  const btnResetZoom = scopeControls.append("button")
    .attr("type", "button")
    .attr("class", "m8-filter-pill m8-reset-pill")
    .style("display", "none")
    .text("Reset zoom");

  const btnWorld = scopeControls.append("button")
    .attr("type", "button")
    .attr("class", "m8-filter-pill is-active")
    .text("World");

  const stage = root.append("div").attr("class", "m8-stage");

  const hoverBubble = root.append("div")
    .attr("class", "fig09-hover-bubble m8-hover-pill")
    .style("opacity", 0);

  const callout = root.append("div")
    .attr("class", "fig09-point-callout m8-callout")
    .style("display", "none");

  function hideBubble() {
    hoverBubble.style("opacity", 0);
  }

  function moveBubble(clientX, clientY) {
    const rect = host.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - 240));
    const top = Math.max(8, Math.min(clientY - rect.top - 36, rect.height - 60));
    hoverBubble.style("left", `${left}px`).style("top", `${top}px`);
  }

  function markPinned() {
    if (regionsSel) regionsSel.classed("is-pinned", f => String(f.id) === pinnedIso);
  }

  function closeCallout() {
    pinnedIso = null;
    callout.style("display", "none").html("");
    markPinned();
  }

  function openCallout(d, clientX, clientY) {
    pinnedIso = d.isoN3;
    hideBubble();
    markPinned();

    callout
      .style("display", "block")
      .html(
        `<div class="fig09-callout-head">` +
          `<strong>${d.country}</strong>` +
          `<span class="m8-callout-tag">${d.year} grid</span>` +
          `<button type="button" class="fig09-callout-close" aria-label="Close details">&times;</button>` +
        `</div>` +
        `<div>Same 0.24 Wh prompt: <strong>${fmtMg(d.co2mg)} mg CO₂</strong> (${ratioText(d.ratio)} world average)</div>` +
        `<div>Grid carbon intensity: <strong>${Math.round(d.intensity)} g CO₂/kWh</strong></div>` +
        `<div>Low-carbon electricity: <strong>${d.lowCarbon.toFixed(1)}%</strong></div>` +
        `<div class="fig09-callout-water">One million prompts here &asymp; <strong>${fmtMg(d.co2mg)} kg CO₂</strong></div>`
      );

    callout.select(".fig09-callout-close").on("click", ev => {
      ev.stopPropagation();
      closeCallout();
    });

    const rect = host.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 14, rect.width - 330));
    const top = Math.max(8, Math.min(clientY - rect.top - 24, rect.height - 150));
    callout.style("left", `${left}px`).style("top", `${top}px`);
  }

  if (sectionRoot && sectionRoot._m9DocClick) {
    document.removeEventListener("click", sectionRoot._m9DocClick);
  }
  const docClickHandler = ev => {
    if (!host.contains(ev.target) && pinnedIso !== null) closeCallout();
  };
  if (sectionRoot) sectionRoot._m9DocClick = docClickHandler;
  document.addEventListener("click", docClickHandler);

  btnCo2.on("click", () => {
    if (metricMode === "co2") return;
    metricMode = "co2";
    renderAll();
  });

  btnLc.on("click", () => {
    if (metricMode === "lowcarbon") return;
    metricMode = "lowcarbon";
    renderAll();
  });

  btnWorld.on("click", () => {
    closeCallout();
    renderAll();
  });

  // Shared palette: light spring-green -> yellow-ochre -> terracotta -> brown
  // For CO2: low emissions = light green, high emissions = brown.
  // For Low-carbon share: high clean share (e.g., France) = light green, low clean share (e.g., India) = brown.
  const colorCo2 = d3.scaleLinear()
    .domain([minCo2, 55, 113, maxCo2Scale])
    .range(["#d9f0df", "#efe59a", "#e49b4b", "#8c3b19"])
    .clamp(true);

  const colorLc = d3.scaleLinear()
    .domain([minLc, 35, 70, maxLc])
    .range(["#8c3b19", "#e49b4b", "#efe59a", "#d9f0df"])
    .clamp(true);

  function getFill(d) {
    return metricMode === "co2" ? colorCo2(d.co2mg) : colorLc(d.lowCarbon);
  }

  function renderMap() {
    const width = Math.max(680, Math.min(920, host.clientWidth || 820));
    const height = 490;

    btnResetZoom.style("display", "none");

    const svg = stage.append("svg")
      .attr("class", "m8-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", metricMode === "co2"
        ? "Choropleth map of CO2 emitted by one AI prompt on each country's electricity grid"
        : "Choropleth map of the low-carbon share of each country's electricity");

    const projection = d3.geoNaturalEarth1()
      .fitExtent([[18, 16], [width - 18, height - 92]], worldCountries);

    const path = d3.geoPath(projection);
    const defs = svg.append("defs");
    const mapG = svg.append("g").attr("class", "m8-map-layer");

    regionsSel = mapG.append("g")
      .attr("class", "m9-regions")
      .selectAll("path")
      .data(worldCountries.features)
      .join("path")
      .attr("d", path)
      .attr("class", f => (byId.has(String(f.id)) ? "m9-region is-active" : "m9-region is-nodata"))
      .attr("fill", f => {
        const rec = byId.get(String(f.id));
        return rec ? getFill(rec) : "#eef2f6";
      })
      .on("pointerenter", function (event, f) {
        const rec = byId.get(String(f.id));
        if (!rec) return;
        d3.select(this).classed("is-hovered", true).raise();
        if (pinnedIso !== rec.isoN3) {
          hoverBubble
            .html(
              `<strong>${rec.country}</strong><br>` +
              `${fmtMg(rec.co2mg)} mg CO₂ per prompt<br>` +
              `${Math.round(rec.intensity)} g/kWh, ${rec.lowCarbon.toFixed(0)}% low-carbon`
            )
            .style("opacity", 1);
          moveBubble(event.clientX, event.clientY);
        }
      })
      .on("pointermove", (event, f) => {
        const rec = byId.get(String(f.id));
        if (rec && pinnedIso !== rec.isoN3) moveBubble(event.clientX, event.clientY);
      })
      .on("pointerleave", function () {
        d3.select(this).classed("is-hovered", false);
        hideBubble();
      })
      .on("click", (event, f) => {
        const rec = byId.get(String(f.id));
        if (!rec) return;
        event.stopPropagation();
        if (pinnedIso === rec.isoN3) closeCallout();
        else openCallout(rec, event.clientX, event.clientY);
      });

    markPinned();

    // Dynamic zoom & pan
    const zoom = d3.zoom()
      .scaleExtent([1, 10])
      .translateExtent([[-width * 0.25, -height * 0.25], [width * 1.25, height * 1.25]])
      .on("zoom", event => {
        const t = event.transform;
        const k = t.k;
        mapG.attr("transform", t);
        regionsSel.style("stroke-width", function () {
          const isNoData = d3.select(this).classed("is-nodata");
          const base = isNoData ? 0.55 : 0.5;
          return `${base / Math.pow(k, 0.65)}px`;
        });
        const isDefault = Math.abs(k - 1) < 0.02 && Math.abs(t.x) < 2 && Math.abs(t.y) < 2;
        btnResetZoom.style("display", isDefault ? "none" : "inline-flex");
      });

    svg.call(zoom);

    btnResetZoom.on("click", () => {
      svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
    });

    // Bottom-left stacked legend:
    // For lowcarbon mode, gradient runs 0% (brown) -> 100% (light green)
    const gradId = `m9-legend-grad-${Math.random().toString(36).slice(2, 8)}`;
    const grad = defs.append("linearGradient")
      .attr("id", gradId)
      .attr("x1", "0%")
      .attr("x2", "100%");

    const domMin = metricMode === "co2" ? minCo2 : minLc;
    const domMax = metricMode === "co2" ? maxCo2Scale : maxLc;

    d3.range(0, 1.01, 0.05).forEach(t => {
      const val = domMin + t * (domMax - domMin);
      const col = getFill({ co2mg: val, lowCarbon: val });
      grad.append("stop")
        .attr("offset", `${t * 100}%`)
        .attr("stop-color", col);
    });

    const boxX = 14;
    const boxY = height - 74;
    const boxW = 204;
    const boxH = 60;
    const padX = 9;
    const barW = 186;
    const barH = 6;

    const legendG = svg.append("g").attr("class", "m9-legend");

    legendG.append("rect")
      .attr("x", boxX)
      .attr("y", boxY)
      .attr("width", boxW)
      .attr("height", boxH)
      .attr("rx", 6)
      .attr("fill", "rgba(252, 252, 253, 0.92)")
      .attr("stroke", "#e2e8f0")
      .attr("stroke-width", 0.75);

    // Row 1 (indented left): No 2024 data swatch
    const r1Y = boxY + 7.5;
    legendG.append("rect")
      .attr("class", "m9-legend-swatch")
      .attr("x", boxX + padX)
      .attr("y", r1Y)
      .attr("width", 8.5)
      .attr("height", 6.5)
      .attr("rx", 1.5)
      .attr("fill", "#eef2f6");

    legendG.append("text")
      .attr("class", "m8-legend-muted")
      .attr("x", boxX + padX + 12)
      .attr("y", r1Y + 5.5)
      .style("font-size", "6.8px")
      .text("No 2024 data");

    // Row 2: Gradient bar
    const barX = boxX + padX;
    const barY = boxY + 20;
    legendG.append("rect")
      .attr("x", barX)
      .attr("y", barY)
      .attr("width", barW)
      .attr("height", barH)
      .attr("rx", 2)
      .attr("fill", `url(#${gradId})`)
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 0.6);

    // World-average marker along gradient
    const worldValue = worldRow
      ? (metricMode === "co2" ? worldRow.co2mg : worldRow.lowCarbon)
      : (metricMode === "co2" ? 113.06 : 40.9);
    const ratioPos = Math.max(0, Math.min(1, (worldValue - domMin) / (domMax - domMin)));
    const markX = barX + ratioPos * barW;

    legendG.append("line")
      .attr("class", "m9-legend-world")
      .attr("x1", markX)
      .attr("x2", markX)
      .attr("y1", barY - 2)
      .attr("y2", barY + barH + 2);

    // Row 3: Min / Max endpoint labels + compact world average note
    legendG.append("text")
      .attr("class", "m8-legend-end")
      .attr("x", barX)
      .attr("y", barY + 15.5)
      .attr("text-anchor", "start")
      .style("font-size", "6.8px")
      .text(metricMode === "co2" ? `${fmtMg(minCo2)} mg (low)` : `${minLc.toFixed(0)}% (low clean)`);

    legendG.append("text")
      .attr("class", "m9-legend-world-label")
      .attr("x", barX + barW * 0.52)
      .attr("y", barY + 15.5)
      .attr("text-anchor", "middle")
      .style("font-size", "6.5px")
      .text(metricMode === "co2" ? `World ~${Math.round(worldValue)} mg` : `World ~${worldValue.toFixed(0)}%`);

    legendG.append("text")
      .attr("class", "m8-legend-end")
      .attr("x", barX + barW)
      .attr("y", barY + 15.5)
      .attr("text-anchor", "end")
      .style("font-size", "6.8px")
      .text(metricMode === "co2" ? `${maxCo2Scale}+ mg (high)` : `${maxLc.toFixed(0)}% (high clean)`);

    // Row 4: Metric unit caption inside box
    legendG.append("text")
      .attr("class", "m9-legend-title")
      .attr("x", barX)
      .attr("y", barY + 27.5)
      .style("font-size", "6.8px")
      .text(metricMode === "co2" ? "mg CO₂ / prompt (= kg / 1M)" : "Low-carbon share of electricity (%)");

    svg.append("text")
      .attr("x", width - 16)
      .attr("y", height - 14)
      .attr("text-anchor", "end")
      .attr("class", "m8-hint")
      .style("font-size", "8px")
      .text("Scroll or drag to zoom · Click a country for grid details");
  }

  function renderAll() {
    btnCo2.classed("is-active", metricMode === "co2");
    btnLc.classed("is-active", metricMode === "lowcarbon");
    btnWorld.classed("is-active", true);

    stage.html("");
    renderMap();
  }

  renderAll();
}