const CSV_PATH = "data/M8_GPT3_Water.csv";
const WORLD_ATLAS_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
const US_STATES_ATLAS_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

const ISO_TO_NUMERIC = {
  AUS: "036", AUT: "040", BRA: "076", CAN: "124", DNK: "208", FIN: "246",
  DEU: "276", GRC: "300", IND: "356", IDN: "360", IRL: "372", ITA: "380",
  JPN: "392", KOR: "410", MYS: "458", MEX: "484", NLD: "528", NZL: "554",
  POL: "616", SGP: "702", ZAF: "710", ESP: "724", SWE: "752", TWN: "158",
  GBR: "826", USA: "840"
};

export const section = `<section class="chart-section" id="M8_gpt3_water" aria-labelledby="M8_gpt3_water-title">
      <div class="container">
        <h2 id="M8_gpt3_water-title">How much does geography change AI's water footprint?</h2>
        <p class="chart-lede">Estimated operational water footprint for training and running <strong>GPT-3</strong> across <strong>9 countries</strong> and <strong>8 U.S. states</strong>, comparing how many requests empty a <strong>500 ml bottle</strong> and how many <strong>million liters</strong> training consumes. <br><strong>Hatched</strong> regions host Microsoft data centers but have no public efficiency data.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-M8_gpt3_water">
            <p class="chart-placeholder">Loading map…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Map 2.</strong> GPT-3 operational water consumption by country and U.S. state.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> Li et al., <em>Making AI Less Thirsty</em>; Microsoft</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Toggle between <strong># Requests for 500 ml</strong> (fewer requests = higher water intensity per query) and <strong>Training Water (Million L)</strong>, and switch between <strong>World Map</strong> and <strong>US States focus</strong>. Locations marked with <code>*</code> are Microsoft data centers under construction as of July 2023, with projected PUE and WUE.
                <br><strong>Why so few colored regions.</strong> Following Li et al., a location is colored only when all three inputs exist: Microsoft's location-level PUE and on-site WUE, and the grid water intensity (EWIF) from WRI's <em>Guidance for Calculating Water Use Embedded in Purchased Electricity</em> (2020). Water per request = 0.004 kWh × (WUE + PUE × EWIF); training = 1,287 MWh × the same factor. Microsoft's 2024–2025 datacenter fact sheets no longer publish location-level PUE/WUE, disclosing only broad regional averages, while its 2026 Environmental Data Fact Sheet reports site-level water <em>withdrawal</em> rather than on-site <em>consumption</em> WUE per IT kWh. Singapore and Taiwan have Microsoft PUE/WUE but lack WRI EWIF values, which is why the paper excluded them.
                <br><strong>Hatched regions</strong> host Microsoft data centers (operating or announced, per Microsoft's "Microsoft in your community" pages) without comparable public efficiency metrics. Light-gray regions are outside both sources (<code>M8_GPT3_Water.csv</code>).
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">6.7&times;<strong class="takeaway-subfigure">Geographic Water Gap</strong></p>
          <p class="takeaway-text">Running the exact same <strong>GPT-3</strong> model consumes from <strong>7.1 ml per request in Ireland</strong> (<strong>70.4 requests</strong> per 500 ml bottle; <strong>2.29M L</strong> for training) up to <strong>47.5 ml in Washington State</strong> (just <strong>10.5 requests</strong> per 500 ml; <strong>15.29M L</strong> for training): nearly a sevenfold difference driven solely by location.</p>
        </div>
        <div class="chart-text">
          <p><strong>Why the same model drinks differently across the map:</strong> An AI query's operational water footprint depends on two local levers: how much water a data center evaporates on-site to cool its servers (<em>On-site WUE</em>) and how much water power plants evaporate off-site to generate the electricity feeding the local grid (<em>Off-site EWIF</em>). <br><strong>Washington State</strong> ranks worst (47.5 ml per request; 10.5 queries per 500 ml bottle) primarily because its hydropower-heavy grid carries a very high reservoir evaporation intensity (<strong>9.50 L/kWh</strong>), compounded by evaporative cooling on-site (0.95 L/kWh). <br>By contrast, <strong>Ireland</strong> ranks best (7.1 ml per request; 70.4 queries per 500 ml bottle) thanks to a cool, humid Atlantic climate that enables water-thrifty free-air cooling year-round (<strong>0.02 L/kWh</strong> on-site) paired with a wind based grid with low water intensity (<strong>1.48 L/kWh</strong> off-site).</p>
          <p><strong>Why so many industrialized countries are hatched (missing public data):</strong> Major cloud markets across Europe, East Asia, and North America, including Germany, the United Kingdom, Italy, Japan, South Korea, and Canada, appear hatched because facility-level water reporting remains largely voluntary and fragmented. Operators rarely disclose site-by-site on-site water consumption per unit of IT energy (and Microsoft shifted in 2024–2025 toward aggregated regional averages), while standardized national electricity water-intensity factors (EWIF) are still unavailable or inconsistent across many grids, leaving much of AI's real-world water footprint opaque even in heavily digitized economies.</p>
          <p><strong>From places to seasons.</strong> Even in one place the answer is not fixed, because weather and the power mix change through the year. <a href="#wue_seasonal">Figure 13</a> follows water efficiency (WUE) month by month in four US cities with very different climates and grids: <strong>Miami</strong>, <strong>Seattle</strong>, <strong>Fargo</strong> and <strong>New York City</strong>.</p>
        </div>
      </div>
    </section>`;

let worldAtlasPromise = null;
let usStatesPromise = null;

function loadWorldAtlas() {
  if (!worldAtlasPromise) worldAtlasPromise = d3.json(WORLD_ATLAS_URL);
  return worldAtlasPromise;
}

function loadUsStatesAtlas() {
  if (!usStatesPromise) usStatesPromise = d3.json(US_STATES_ATLAS_URL);
  return usStatesPromise;
}

export async function render(sectionRoot) {
  const host = sectionRoot && sectionRoot.querySelector
    ? (sectionRoot.querySelector("#chart-M8_gpt3_water") || sectionRoot)
    : document.querySelector("#chart-M8_gpt3_water");

  if (!host) return;

  const [rawRows, worldTopo, usStatesTopo] = await Promise.all([
    d3.csv(CSV_PATH, d3.autoType),
    loadWorldAtlas(),
    loadUsStatesAtlas()
  ]);

  const rows = rawRows.map(d => ({
    location: String(d.location || "").trim(),
    regionType: String(d.region_type || "").trim(),
    projected: String(d.projected_2023).toLowerCase() === "true" || d.projected_2023 === true,
    isoA3: String(d.iso_a3 || "").trim(),
    usFips: d.us_fips ? String(d.us_fips).padStart(2, "0") : "",
    pue: Number(d.pue),
    onsiteWue: Number(d.onsite_wue_l_kwh),
    offsiteEwif: Number(d.offsite_ewif_l_kwh),
    trainOnsite: Number(d.training_onsite_million_l),
    trainOffsite: Number(d.training_offsite_million_l),
    trainTotal: Number(d.training_total_million_l),
    reqOnsite: Number(d.request_onsite_ml),
    reqOffsite: Number(d.request_offsite_ml),
    reqTotal: Number(d.request_total_ml),
    req500ml: Number(d.requests_per_500ml),
    status: String(d.data_status || "paper").trim(),
    note: String(d.status_note || "").trim()
  }));

  rows.forEach(d => { d.hasData = d.status === "paper"; });

  const worldCountries = topojson.feature(worldTopo, worldTopo.objects.countries);
  worldCountries.features = worldCountries.features.filter(f => String(f.id) !== "010");
  const usStates = topojson.feature(usStatesTopo, usStatesTopo.objects.states);
  const usNationMesh = topojson.mesh(usStatesTopo, usStatesTopo.objects.states, (a, b) => a === b);

  // Interactive state
  let metricMode = "requests"; // "requests" | "training"
  let scopeMode = "world"; // "world" | "us"
  let pinnedLoc = null;

  host.innerHTML = "";
  const root = d3.select(host);

  // Top HUD aligned with M1 style
  const hud = root.append("div").attr("class", "m8-hud");

  // Left: Metric segmented switch with small icons
  const metricSwitch = hud.append("div")
    .attr("class", "m8-view-switch")
    .attr("role", "group")
    .attr("aria-label", "Water metric");

  const btnRequests = metricSwitch.append("button")
    .attr("type", "button")
    .attr("class", "m8-mode-btn is-active")
    .html(`<span class="m8-icon-bottle" aria-hidden="true"></span># Requests for 500 ml`);

  const btnTraining = metricSwitch.append("button")
    .attr("type", "button")
    .attr("class", "m8-mode-btn")
    .html(`<span class="m8-icon-drop" aria-hidden="true"></span>Training Water (Million L)`);

  // Right: Scope pills (World Map | US States focus + Reset zoom when zoomed)
  const scopeControls = hud.append("div")
    .attr("class", "m8-pill-group")
    .attr("role", "group")
    .attr("aria-label", "Geographic scope");

  const btnResetZoom = scopeControls.append("button")
    .attr("type", "button")
    .attr("class", "m8-filter-pill m8-reset-pill")
    .style("display", "none")
    .text("Reset zoom");

  const btnWorld = scopeControls.append("button")
    .attr("type", "button")
    .attr("class", "m8-filter-pill is-active")
    .text("World Map");

  const btnUs = scopeControls.append("button")
    .attr("type", "button")
    .attr("class", "m8-filter-pill")
    .text("US States focus");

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
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - 230));
    const top = Math.max(8, Math.min(clientY - rect.top - 36, rect.height - 52));
    hoverBubble.style("left", `${left}px`).style("top", `${top}px`);
  }

  function closeCallout() {
    pinnedLoc = null;
    callout.style("display", "none").html("");
  }

  function openCallout(d, clientX, clientY) {
    pinnedLoc = d.location;
    hideBubble();
    const star = d.projected ? "*" : "";
    const statusNote = d.projected
      ? "Projected (under construction July 2023)"
      : "Operating / benchmark data";

    const onsiteShare = d.reqTotal > 0 ? ((d.reqOnsite / d.reqTotal) * 100).toFixed(1) : "0.0";
    const offsiteShare = d.reqTotal > 0 ? ((d.reqOffsite / d.reqTotal) * 100).toFixed(1) : "0.0";

    callout
      .style("display", "block")
      .html(
        `<div class="fig09-callout-head">` +
          `<strong>${d.location}${star}</strong>` +
          `<span class="m8-callout-tag">${d.regionType}</span>` +
          `<button type="button" class="fig09-callout-close" aria-label="Close details">&times;</button>` +
        `</div>` +
        `<div>500 ml bottle: <strong>${d.req500ml.toFixed(1)} requests</strong> (<strong>${d.reqTotal.toFixed(2)} ml</strong>/req)</div>` +
        `<div>Training GPT-3: <strong>${d.trainTotal.toFixed(2)} million L</strong> (${d.trainOnsite.toFixed(2)}M on-site + ${d.trainOffsite.toFixed(2)}M off-site)</div>` +
        `<div class="fig09-callout-water">Split: <strong>${onsiteShare}%</strong> on-site · <strong>${offsiteShare}%</strong> off-site · PUE <strong>${d.pue.toFixed(2)}</strong> · ${statusNote}</div>`
      );

    callout.select(".fig09-callout-close").on("click", ev => {
      ev.stopPropagation();
      closeCallout();
    });

    const rect = host.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 14, rect.width - 330));
    const top = Math.max(8, Math.min(clientY - rect.top - 24, rect.height - 145));
    callout.style("left", `${left}px`).style("top", `${top}px`);
  }

  if (sectionRoot && sectionRoot._m8DocClick) {
    document.removeEventListener("click", sectionRoot._m8DocClick);
  }
  const docClickHandler = ev => {
    if (!host.contains(ev.target) && pinnedLoc !== null) {
      closeCallout();
    }
  };
  if (sectionRoot) {
    sectionRoot._m8DocClick = docClickHandler;
  }
  document.addEventListener("click", docClickHandler);

  btnRequests.on("click", () => {
    if (metricMode === "requests") return;
    metricMode = "requests";
    renderAll();
  });

  btnTraining.on("click", () => {
    if (metricMode === "training") return;
    metricMode = "training";
    renderAll();
  });

  btnWorld.on("click", () => {
    if (scopeMode === "world") return;
    scopeMode = "world";
    closeCallout();
    renderAll();
  });

  btnUs.on("click", () => {
    if (scopeMode === "us") return;
    scopeMode = "us";
    closeCallout();
    renderAll();
  });

  const aquaToBlue = d3.scaleLinear()
    .domain([0, 0.35, 0.7, 1])
    .range(["#6ee7b7", "#2dd4bf", "#0284c7", "#1e3a8a"])
    .interpolate(d3.interpolateRgb);

  const colorReq = d3.scaleSequential()
    .domain([70.4, 10.5])
    .interpolator(aquaToBlue)
    .clamp(true);

  const colorTrain = d3.scaleSequential()
    .domain([2.287, 15.285])
    .interpolator(aquaToBlue)
    .clamp(true);


  function getFill(d) {
    return metricMode === "requests" ? colorReq(d.req500ml) : colorTrain(d.trainTotal);
  }

  function renderMap() {
    const width = Math.max(680, Math.min(920, host.clientWidth || 820));
    const height = 475;

    btnResetZoom.style("display", "none");

    const svg = stage.append("svg")
      .attr("class", "m8-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", scopeMode === "world"
        ? "World choropleth map of GPT-3 operational water consumption"
        : "United States choropleth map of GPT-3 operational water consumption");

    let projection;
    let features;
    let lookupById;

    if (scopeMode === "world") {
      projection = d3.geoNaturalEarth1()
        .fitExtent([[18, 16], [width - 18, height - 88]], worldCountries);

      features = worldCountries.features;
      lookupById = new Map();
      rows
        .filter(d => d.regionType === "Country" || d.regionType === "US Benchmark")
        .forEach(d => {
          const numId = ISO_TO_NUMERIC[d.isoA3];
          if (numId) lookupById.set(numId, d);
        });
    } else {
      projection = d3.geoAlbersUsa()
        .fitExtent([[28, 18], [width - 28, height - 88]], usStates);

      features = usStates.features;
      lookupById = new Map();
      rows
        .filter(d => d.regionType === "US State")
        .forEach(d => {
          if (d.usFips) lookupById.set(d.usFips, d);
        });
    }

    const path = d3.geoPath(projection);
    const padLen = scopeMode === "world" ? 3 : 2;
    const defs = svg.append("defs");

    // Hatch pattern for "Microsoft data centers, no public metrics"
    const hatchId = `m8-hatch-${Math.random().toString(36).slice(2, 8)}`;
    const hatch = defs.append("pattern")
      .attr("id", hatchId)
      .attr("patternUnits", "userSpaceOnUse")
      .attr("width", 6)
      .attr("height", 6)
      .attr("patternTransform", "rotate(45)");
    hatch.append("rect").attr("class", "m8-hatch-bg").attr("width", 6).attr("height", 6);
    hatch.append("line").attr("class", "m8-hatch-line").attr("x1", 0).attr("y1", 0).attr("x2", 0).attr("y2", 6);

    const mapG = svg.append("g").attr("class", "m8-map-layer");

    const regionsG = mapG.append("g")
      .attr("class", "m8-regions")
      .selectAll("path")
      .data(features)
      .join("path")
      .attr("d", path)
      .attr("class", f => {
        const rec = lookupById.get(String(f.id).padStart(padLen, "0"));
        if (!rec) return "m8-region";
        return rec.hasData ? "m8-region is-active" : "m8-region is-nometrics";
      })
      .attr("fill", f => {
        const rec = lookupById.get(String(f.id).padStart(padLen, "0"));
        if (!rec) return "#eef2f6";
        return rec.hasData ? getFill(rec) : `url(#${hatchId})`;
      })
      .on("pointerenter", function (event, f) {
        const rec = lookupById.get(String(f.id).padStart(padLen, "0"));
        if (!rec) return;
        d3.select(this).classed("is-hovered", true).raise();

        if (!rec.hasData) {
          hoverBubble
            .html(
              `<strong>${rec.location}</strong><br>` +
              `Microsoft data centers present<br>` +
              `No public PUE/WUE, not estimated` +
              (rec.note ? `<br><em>${rec.note}</em>` : "")
            )
            .style("opacity", 1);
          moveBubble(event.clientX, event.clientY);
          return;
        }

        if (pinnedLoc !== rec.location) {
          const star = rec.projected ? "*" : "";
          hoverBubble
            .html(
              `<strong>${rec.location}${star}</strong><br>` +
              `${rec.req500ml.toFixed(1)} requests / 500 ml (${rec.reqTotal.toFixed(1)} ml)<br>` +
              `Training: ${rec.trainTotal.toFixed(2)} million L`
            )
            .style("opacity", 1);
          moveBubble(event.clientX, event.clientY);
        }
      })
      .on("pointermove", (event, f) => {
        const rec = lookupById.get(String(f.id).padStart(padLen, "0"));
        if (rec && pinnedLoc !== rec.location) {
          moveBubble(event.clientX, event.clientY);
        }
      })
      .on("pointerleave", function () {
        d3.select(this).classed("is-hovered", false);
        hideBubble();
      })
      .on("click", (event, f) => {
        const rec = lookupById.get(String(f.id).padStart(padLen, "0"));
        if (!rec || !rec.hasData) return;
        event.stopPropagation();
        if (pinnedLoc === rec.location) {
          closeCallout();
        } else {
          openCallout(rec, event.clientX, event.clientY);
        }
      });

    let nationPath = null;
    if (scopeMode === "us") {
      nationPath = mapG.append("path")
        .datum(usNationMesh)
        .attr("class", "m8-nation-outline")
        .attr("d", path);
    }

    // Dynamic zoom & pan (like M1)
    const zoom = d3.zoom()
      .scaleExtent([1, 10])
      .translateExtent([[-width * 0.25, -height * 0.25], [width * 1.25, height * 1.25]])
      .on("zoom", event => {
        const t = event.transform;
        mapG.attr("transform", t);
        const k = t.k;
        regionsG.style("stroke-width", function () {
          const isActive = d3.select(this).classed("is-active");
          const isNoMetrics = d3.select(this).classed("is-nometrics");
          const base = isActive ? 0.9 : (isNoMetrics ? 0.8 : 0.65);
          return `${base / Math.pow(k, 0.65)}px`;
        });
        if (nationPath) {
          nationPath.style("stroke-width", `${1.25 / Math.pow(k, 0.65)}px`);
        }
        const isDefault = Math.abs(k - 1) < 0.02 && Math.abs(t.x) < 2 && Math.abs(t.y) < 2;
        btnResetZoom.style("display", isDefault ? "none" : "inline-flex");
      });

    svg.call(zoom);

    btnResetZoom.on("click", () => {
      svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
    });

    // Bottom-left stacked legend:
    // Top rows (indented left): No Microsoft DCs / Microsoft DCs, no public metrics
    // Bottom row: compact gradient bar with smaller Ireland -> Washington labels
    const gradId = `m8-legend-grad-${Math.random().toString(36).slice(2, 8)}`;
    const grad = defs.append("linearGradient")
      .attr("id", gradId)
      .attr("x1", "0%")
      .attr("x2", "100%");

    d3.range(0, 1.01, 0.1).forEach(t => {
      const col = metricMode === "requests"
        ? colorReq(70.4 + t * (10.5 - 70.4))
        : colorTrain(2.287 + t * (15.285 - 2.287));
      grad.append("stop")
        .attr("offset", `${t * 100}%`)
        .attr("stop-color", col);
    });

    const boxX = 14;
    const boxY = height - 70;
    const boxW = 188;
    const boxH = 58;
    const padX = 9;
    const barW = 170;
    const barH = 6.5;

    const legendG = svg.append("g").attr("class", "m8-legend");

    legendG.append("rect")
      .attr("x", boxX)
      .attr("y", boxY)
      .attr("width", boxW)
      .attr("height", boxH)
      .attr("rx", 6)
      .attr("fill", "rgba(252, 252, 253, 0.92)")
      .attr("stroke", "#e2e8f0")
      .attr("stroke-width", 0.75);

    const r1Y = boxY + 8;
    legendG.append("rect")
      .attr("x", boxX + padX)
      .attr("y", r1Y)
      .attr("width", 9.5)
      .attr("height", 7)
      .attr("rx", 1.5)
      .attr("fill", "#eef2f6")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-width", 0.75);

    legendG.append("text")
      .attr("class", "m8-legend-muted")
      .attr("x", boxX + padX + 13.5)
      .attr("y", r1Y + 6)
      .text("No Microsoft data center listed");

    const r2Y = boxY + 19.5;
    legendG.append("rect")
      .attr("class", "m8-legend-hatch")
      .attr("x", boxX + padX)
      .attr("y", r2Y)
      .attr("width", 9.5)
      .attr("height", 7)
      .attr("rx", 1.5)
      .attr("fill", `url(#${hatchId})`);

    legendG.append("text")
      .attr("class", "m8-legend-muted")
      .attr("x", boxX + padX + 13.5)
      .attr("y", r2Y + 6)
      .text("Microsoft DCs, no public metrics");

    const barX = boxX + padX;
    const barY = boxY + 32;
    legendG.append("rect")
      .attr("x", barX)
      .attr("y", barY)
      .attr("width", barW)
      .attr("height", barH)
      .attr("rx", 2)
      .attr("fill", `url(#${gradId})`)
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 0.6);

    legendG.append("text")
      .attr("class", "m8-legend-end")
      .attr("x", barX)
      .attr("y", barY + 16.5)
      .attr("text-anchor", "start")
      .text(metricMode === "requests" ? "Ireland (70.4 req)" : "Ireland (2.29M L)");

    legendG.append("text")
      .attr("class", "m8-legend-end")
      .attr("x", barX + barW)
      .attr("y", barY + 16.5)
      .attr("text-anchor", "end")
      .text(metricMode === "requests" ? "Washington (10.5 req)" : "Washington (15.29M L)");

    svg.append("text")
      .attr("x", width - 18)
      .attr("y", height - 14)
      .attr("text-anchor", "end")
      .attr("class", "m8-hint")
      .text("Scroll or drag to zoom · Click any colored region for details");
  }

  function renderAll() {
    btnRequests.classed("is-active", metricMode === "requests");
    btnTraining.classed("is-active", metricMode === "training");
    btnWorld.classed("is-active", scopeMode === "world");
    btnUs.classed("is-active", scopeMode === "us");

    stage.html("");
    renderMap();
  }

  renderAll();
}