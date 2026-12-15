const CSV_PATH = "data/M1_Virginia.csv";
const US_ATLAS_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/counties-10m.json";
const VA_FIPS = "51";

const STATUS_ORDER = ["Operating", "Under Construction", "Planned", "Canceled"];

const STATUS_META = {
  "Operating": {
    color: "#0284c7",
    label: "Operating",
    desc: "Active facilities currently drawing power and cooling."
  },
  "Under Construction": {
    color: "#d97706",
    label: "Under Construction",
    desc: "Projects actively being built."
  },
  "Planned": {
    color: "#be123c",
    label: "Planned",
    desc: "Proposed, permitted, or rezoned pipeline."
  },
  "Canceled": {
    color: "#64748b",
    label: "Canceled",
    desc: "Withdrawn, denied, or canceled proposals."
  }
};

function hasNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function fmtInt(n) {
  return Math.round(n).toLocaleString("en-US");
}

function fmtMw(mw) {
  if (!hasNum(mw) || mw <= 0) return "N/A";
  return mw >= 1000
    ? `${(mw / 1000).toFixed(2)} GW (${fmtInt(mw)} MW)`
    : `${mw.toFixed(1)} MW`;
}

function fmtMoney(usd) {
  if (!hasNum(usd) || usd <= 0) return "N/A";
  return usd >= 1e9 ? `$${(usd / 1e9).toFixed(2)}B` : `$${(usd / 1e6).toFixed(0)}M`;
}

export const section = `<section class="chart-section" id="M1_virginia" aria-labelledby="M1_virginia-title">
      <div class="container">
        <h2 id="M1_virginia-title">How fast is Virginia's data center footprint expanding?</h2>
        <p class="chart-lede">Spatial distribution and pipeline breakdown of <strong>932 data center projects</strong> across Virginia: comparing existing facilities against projects under construction and in the planning pipeline.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-M1_virginia">
            <p class="chart-placeholder">Loading map…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Map 1.</strong> Virginia data center projects by status, capacity (<strong>MW</strong>), and state share.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> Cleanview Virginia Data Centers Sample (932 projects)</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Switch between <strong>Points Map</strong> (927 geolocated projects sized by total facility capacity in MW; 5 projects lack coordinates) and <strong>Virginia Share</strong> (state silhouette filled proportionally by project share or declared MW share). Click any status card above to filter in Points Map; click again to show all. Total facility capacity is reported for 832 of 932 records (355/355 Operating, 113/117 Under Construction, 356/430 Planned, 8/30 Canceled) (<code>M1_Virginia.csv</code>).
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">2.1&times;<strong class="takeaway-subfigure">Planned vs. Operating MW</strong></p>
          <p class="takeaway-text">Virginia now has more data centers in the <strong>Planned</strong> stage (<strong>430 projects, 46.1%</strong>) than already <strong>Operating</strong> (<strong>355, 38.1%</strong>), and their declared capacity is more than double: <strong>36,250 MW vs. 17,488 MW</strong>, roughly equivalent to adding <strong>36 large nuclear reactors</strong> of power demand (exceeding Virginia's entire statewide peak electricity load).</p>
        </div>
        <div class="chart-text">
          <p><strong>What the four statuses mean:</strong> <strong>Operating</strong> facilities (355 projects, 17,488 MW) are already live on the grid; <strong>Under Construction</strong> sites (117 projects, 8,265 MW, estimated at <strong>$251.5B</strong>) are actively being built, led by large builds like Digital Realty's 177 MW IAD50 (~$4.8B) and CloudHQ's 151 MW LC8/LC11 campuses (~$4.1B each); <strong>Planned</strong> projects (430 projects, 36,250 MW across 356 reporting sites, over <strong>$1.07T</strong> in estimated investment) have been proposed or rezoned but not yet built; and <strong>Canceled</strong> entries (30 projects, 3.2%) were withdrawn or denied, showing that not every megawatt in the queue will materialize.</p>
          <p><strong>Northern concentration vs. outward sprawl:</strong> The <strong>Points Map</strong> shows how tightly existing infrastructure is packed into Northern Virginia, especially <strong>Loudoun County</strong> (300 projects, 17,861 MW) and <strong>Prince William County</strong> (173 projects, 9,188 MW). As land and grid capacity tighten in the north, developers are pushing south and into central Virginia with giant multi-hundred-million-dollar to multi-billion-dollar campuses, such as <strong>Tract Hanover</strong> (2,100 MW, ~$57B), <strong>Google Goochland</strong> (1,200 MW, ~$41.8B), <strong>Oasis Dahlgren West</strong> in King George (1,200 MW, ~$36.5B), and <strong>CleanArc VA1</strong> in Caroline (900 MW, ~$27.4B).</p>
          <p><strong>Why Northern Virginia and why it is spilling outward:</strong> Proximity to Washington, D.C., Dulles connectivity, and early fiber backbones sparked the cluster, which then snowballed through network effects, low latency, and Virginia's data center tax incentives. Now that land and high-voltage grid connections in Loudoun are tightening, new mega-campuses are spilling into neighboring and southern counties.</p>
          <p><strong>A heated environmental and climate debate in Northern Virginia:</strong> Clustering gigawatts of power and cooling in one corridor has sparked intense scrutiny over water, grid strain, and local heat. A 2026 exploratory assessment in <a href="https://www.frontiersin.org/journals/climate/articles/10.3389/fclim.2026.1648912/full"><em>Frontiers in Climate</em></a> links Northern Virginia's dense data center buildout to urban heat island pressures and reports nearly <strong>7.57 billion liters</strong> of water consumed in 2023 (+63% since 2019). Meanwhile, local heat mapping in Fairfax County, building on satellite data from <a href="https://www.fairfaxcounty.gov/environment-energy-coordination/resilient-fairfax">Resilient Fairfax / NASA DEVELOP</a> and a 2026 state energy-weather modeling partnership with <a href="https://www.energy.virginia.gov/">Virginia Energy and NASA Langley</a>, highlights how urban heat islands and regional climate interact with energy demand, while groups like the <a href="https://www.novaregion.org/DocumentCenter/View/15172">Northern Virginia Regional Commission</a> explore district energy to capture and reuse data center waste heat.</p>
        </div>
      </div>
    </section>`;

let usAtlasPromise = null;
function loadUsAtlas() {
  if (!usAtlasPromise) {
    usAtlasPromise = d3.json(US_ATLAS_URL);
  }
  return usAtlasPromise;
}

export async function render(sectionRoot) {
  const host = sectionRoot && sectionRoot.querySelector
    ? (sectionRoot.querySelector("#chart-M1_virginia") || sectionRoot)
    : document.querySelector("#chart-M1_virginia");

  if (!host) return;

  const [rawRows, usTopo] = await Promise.all([
    d3.csv(CSV_PATH, d3.autoType),
    loadUsAtlas()
  ]);

  const rows = rawRows.map(d => ({
    id: d.id,
    name: String(d.project_name || "Unnamed project").trim(),
    developer: String(d.developer || "Unknown").trim(),
    status: STATUS_ORDER.includes(String(d.status || "").trim())
      ? String(d.status).trim()
      : "Planned",
    constructionStart: d.construction_start ? String(d.construction_start).trim() : null,
    operatingYear: hasNum(d.operating_year) ? Math.round(d.operating_year) : null,
    mw: hasNum(d.total_facility_capacity_mw) ? Number(d.total_facility_capacity_mw) : null,
    itMw: hasNum(d.it_capacity_mw) ? Number(d.it_capacity_mw) : null,
    investment: hasNum(d.estimated_investment_usd) ? Number(d.estimated_investment_usd) : null,
    sqft: hasNum(d.building_square_footage) ? Number(d.building_square_footage) : null,
    county: String(d.county || "Unknown").trim(),
    lat: hasNum(d.latitude) ? Number(d.latitude) : null,
    lon: hasNum(d.longitude) ? Number(d.longitude) : null,
    tenant: d.tenant ? String(d.tenant).trim() : null,
    utility: String(d.utility || "Unknown").trim()
  }));

  const geoRows = rows.filter(d => hasNum(d.lat) && hasNum(d.lon));

  const statusStats = STATUS_ORDER.map(st => {
    const subset = rows.filter(d => d.status === st);
    const mwSubset = subset.filter(d => hasNum(d.mw));
    return {
      status: st,
      color: STATUS_META[st].color,
      count: subset.length,
      pctCount: (subset.length / rows.length) * 100,
      mwCount: mwSubset.length,
      mwSum: d3.sum(mwSubset, d => d.mw)
    };
  });

  const totalKnownMw = d3.sum(statusStats, d => d.mwSum);
  statusStats.forEach(s => {
    s.pctMw = totalKnownMw > 0 ? (s.mwSum / totalKnownMw) * 100 : 0;
  });

  const allCounties = topojson.feature(usTopo, usTopo.objects.counties);
  const vaCounties = {
    type: "FeatureCollection",
    features: allCounties.features.filter(f => String(f.id).padStart(5, "0").startsWith(VA_FIPS))
  };
  const vaStateMesh = topojson.merge(
    usTopo,
    usTopo.objects.counties.geometries.filter(g => String(g.id).padStart(5, "0").startsWith(VA_FIPS))
  );

  let viewMode = "points"; // "points" | "fill"
  let statusFilter = "All"; // "All" | status
  let fillMetric = "count"; // "count" | "mw"
  let regionFocus = "state"; // "state" | "nova"
  let pinnedProject = null;
  let btnResetZoom = null;
  let onResetZoomClick = null;

  host.innerHTML = "";
  const root = d3.select(host);

  const hud = root.append("div").attr("class", "m1-hud");

  const viewSwitch = hud.append("div")
    .attr("class", "m1-view-switch")
    .attr("role", "group")
    .attr("aria-label", "Map display mode");

  const btnPoints = viewSwitch.append("button")
    .attr("type", "button")
    .attr("class", "m1-mode-btn is-active")
    .html(`<span class="m1-btn-dot"></span>Points Map`);

  const btnFill = viewSwitch.append("button")
    .attr("type", "button")
    .attr("class", "m1-mode-btn")
    .html(`<span class="m1-btn-fill-icon"></span>Virginia Share`);

  const contextControls = hud.append("div").attr("class", "m1-context-controls");

  const kpiStrip = root.append("div").attr("class", "m1-kpi-strip");
  statusStats.forEach(s => {
    const card = kpiStrip.append("button")
      .attr("type", "button")
      .attr("class", "m1-kpi-card")
      .attr("data-status", s.status)
      .on("click", () => {
        if (viewMode !== "points") {
          viewMode = "points";
        }
        statusFilter = statusFilter === s.status ? "All" : s.status;
        pinnedProject = null;
        renderAll();
      });

    card.append("div")
      .attr("class", "m1-kpi-top")
      .html(`<span class="m1-swatch" style="background:${s.color}"></span><span>${s.status}</span>`);

    card.append("div")
      .attr("class", "m1-kpi-val")
      .html(`<strong>${fmtInt(s.count)}</strong> <span>(${s.pctCount.toFixed(1)}%)</span>`);

    card.append("div")
      .attr("class", "m1-kpi-sub")
      .text(`${fmtInt(s.mwSum)} MW declared`);
  });

  const stage = root.append("div").attr("class", "m1-stage");

  const hoverBubble = root.append("div")
    .attr("class", "fig09-hover-bubble m1-hover-pill")
    .style("opacity", 0);

  const callout = root.append("div")
    .attr("class", "fig09-point-callout m1-callout")
    .style("display", "none");

  function hideBubble() {
    hoverBubble.style("opacity", 0);
  }

  function moveBubble(clientX, clientY) {
    const rect = host.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - 220));
    const top = Math.max(8, Math.min(clientY - rect.top - 32, rect.height - 46));
    hoverBubble.style("left", `${left}px`).style("top", `${top}px`);
  }

  function closeCallout() {
    pinnedProject = null;
    callout.style("display", "none").html("");
  }

  function openProjectCallout(d, clientX, clientY) {
    pinnedProject = d.id;
    hideBubble();
    const col = STATUS_META[d.status]?.color || "#0284c7";
    const yearInfo = d.operatingYear
      ? (d.status === "Operating" ? `Opened: <strong>${d.operatingYear}</strong>` : `Target year: <strong>${d.operatingYear}</strong>`)
      : `Timeline: <strong>Not disclosed</strong>`;

    callout
      .style("display", "block")
      .html(
        `<div class="fig09-callout-head">` +
          `<strong>${d.name}</strong>` +
          `<span style="color:${col};font-weight:700">${d.status}</span>` +
          `<button type="button" class="fig09-callout-close" aria-label="Close details">&times;</button>` +
        `</div>` +
        `<div>Developer: <strong>${d.developer}</strong> · County: <strong>${d.county}</strong></div>` +
        `<div>Facility capacity: <strong>${fmtMw(d.mw)}</strong> · IT: <strong>${fmtMw(d.itMw)}</strong></div>` +
        `<div class="fig09-callout-water">${yearInfo} · Est. investment: <strong>${fmtMoney(d.investment)}</strong></div>`
      );

    callout.select(".fig09-callout-close").on("click", ev => {
      ev.stopPropagation();
      closeCallout();
    });

    const rect = host.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 14, rect.width - 310));
    const top = Math.max(8, Math.min(clientY - rect.top - 24, rect.height - 135));
    callout.style("left", `${left}px`).style("top", `${top}px`);
  }

  if (sectionRoot && sectionRoot._m1DocClick) {
    document.removeEventListener("click", sectionRoot._m1DocClick);
  }
  const docClickHandler = ev => {
    if (!host.contains(ev.target) && pinnedProject !== null) {
      closeCallout();
    }
  };
  if (sectionRoot) {
    sectionRoot._m1DocClick = docClickHandler;
  }
  document.addEventListener("click", docClickHandler);

  btnPoints.on("click", () => {
    if (viewMode === "points") return;
    viewMode = "points";
    closeCallout();
    renderAll();
  });

  btnFill.on("click", () => {
    if (viewMode === "fill") return;
    viewMode = "fill";
    statusFilter = "All";
    closeCallout();
    renderAll();
  });

  function renderContextControls() {
    contextControls.html("");
    btnResetZoom = null;

    if (viewMode === "points") {
      const zoomGroup = contextControls.append("div").attr("class", "m1-pill-group");

      btnResetZoom = zoomGroup.append("button")
        .attr("type", "button")
        .attr("class", "m1-filter-pill m1-reset-pill")
        .style("display", "none")
        .text("Reset zoom")
        .on("click", () => {
          if (onResetZoomClick) onResetZoomClick();
        });

      zoomGroup.append("button")
        .attr("type", "button")
        .attr("class", `m1-filter-pill${regionFocus === "state" ? " is-active" : ""}`)
        .text("Full Virginia")
        .on("click", () => {
          regionFocus = "state";
          renderAll();
        });

      zoomGroup.append("button")
        .attr("type", "button")
        .attr("class", `m1-filter-pill${regionFocus === "nova" ? " is-active" : ""}`)
        .text("Northern VA zoom")
        .on("click", () => {
          regionFocus = "nova";
          renderAll();
        });
    } else {
      const metricGroup = contextControls.append("div").attr("class", "m1-pill-group");
      metricGroup.append("button")
        .attr("type", "button")
        .attr("class", `m1-filter-pill${fillMetric === "count" ? " is-active" : ""}`)
        .text("Share of projects (932)")
        .on("click", () => {
          fillMetric = "count";
          renderAll();
        });

      metricGroup.append("button")
        .attr("type", "button")
        .attr("class", `m1-filter-pill${fillMetric === "mw" ? " is-active" : ""}`)
        .text("Share of declared MW (65.7 GW)")
        .on("click", () => {
          fillMetric = "mw";
          renderAll();
        });
    }
  }

  function renderPointsView() {
    const width = Math.max(680, Math.min(920, host.clientWidth || 820));
    const height = 465;

    const projection = d3.geoConicConformal()
      .parallels([37, 39])
      .rotate([78.5, 0])
      .fitExtent([[22, 16], [width - 22, height - 54]], vaStateMesh);

    const path = d3.geoPath(projection);

    const svg = stage.append("svg")
      .attr("class", "m1-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Map of data center projects across Virginia");

    const mapLayer = svg.append("g").attr("class", "m1-map-layer");

    mapLayer.append("g")
      .attr("class", "m1-counties")
      .selectAll("path")
      .data(vaCounties.features)
      .join("path")
      .attr("d", path)
      .append("title")
      .text(d => `${d.properties?.name || "County"} County, VA`);

    mapLayer.append("path")
      .datum(vaStateMesh)
      .attr("class", "m1-state-outline")
      .attr("d", path);

    const hubs = [
      { name: "Ashburn / Loudoun", lon: -77.487, lat: 39.043, dx: 10, dy: -8 },
      { name: "Prince William", lon: -77.52, lat: 38.73, dx: 10, dy: 6 },
      { name: "Richmond / Henrico", lon: -77.436, lat: 37.54, dx: 10, dy: 4 },
      { name: "Mecklenburg", lon: -78.36, lat: 36.68, dx: 8, dy: -6 }
    ];

    const hubG = mapLayer.append("g").attr("class", "m1-hub-labels");
    hubs.forEach(h => {
      const pt = projection([h.lon, h.lat]);
      if (!pt) return;
      hubG.append("text")
        .attr("x", pt[0] + h.dx)
        .attr("y", pt[1] + h.dy)
        .text(h.name);
    });

    const maxMw = d3.max(geoRows, d => d.mw) || 2100;
    const rScale = d3.scaleSqrt()
      .domain([0, maxMw])
      .range([2.6, 17]);

    // Tiny sample circles specifically for the bottom-left legend
    const legendRScale = d3.scaleSqrt()
      .domain([0, maxMw])
      .range([1.1, 5.5]);

    const visibleRows = statusFilter === "All"
      ? geoRows
      : geoRows.filter(d => d.status === statusFilter);

    const pointsG = mapLayer.append("g").attr("class", "m1-points");

    pointsG.selectAll("circle")
      .data(visibleRows, d => d.id)
      .join("circle")
      .attr("class", "m1-point")
      .attr("cx", d => projection([d.lon, d.lat])[0])
      .attr("cy", d => projection([d.lon, d.lat])[1])
      .attr("r", d => (hasNum(d.mw) ? rScale(d.mw) : 2.5))
      .attr("fill", d => STATUS_META[d.status].color)
      .on("pointerenter", function (event, d) {
        d3.select(this).classed("is-hovered", true).raise();
        if (pinnedProject !== d.id) {
          const mwTxt = hasNum(d.mw) ? ` · ${d.mw.toFixed(0)} MW` : "";
          hoverBubble
            .html(`<strong>${d.name}</strong><br>${d.status}${mwTxt}`)
            .style("opacity", 1);
          moveBubble(event.clientX, event.clientY);
        }
      })
      .on("pointermove", (event, d) => {
        if (pinnedProject !== d.id) {
          moveBubble(event.clientX, event.clientY);
        }
      })
      .on("pointerleave", function () {
        d3.select(this).classed("is-hovered", false);
        hideBubble();
      })
      .on("click", (event, d) => {
        event.stopPropagation();
        if (pinnedProject === d.id) {
          closeCallout();
        } else {
          openProjectCallout(d, event.clientX, event.clientY);
        }
      });

    const zoom = d3.zoom()
      .scaleExtent([1, 14])
      .on("zoom", event => {
        const t = event.transform;
        const k = t.k;
        mapLayer.attr("transform", t);
        pointsG.selectAll("circle")
          .attr("r", d => (hasNum(d.mw) ? rScale(d.mw) : 2.5) / Math.pow(k, 0.55))
          .style("stroke-width", `${0.75 / Math.pow(k, 0.5)}px`);
        hubG.style("opacity", k > 3.2 ? 0 : 1);

        if (btnResetZoom) {
          const isDefault = Math.abs(k - 1) < 0.02 && Math.abs(t.x) < 2 && Math.abs(t.y) < 2;
          btnResetZoom.style("display", isDefault ? "none" : "inline-flex");
        }
      });

    svg.call(zoom);

    onResetZoomClick = () => {
      if (regionFocus === "nova") {
        regionFocus = "state";
        renderAll();
      } else {
        svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
      }
    };

    if (regionFocus === "nova") {
      const novaCenter = projection([-77.48, 38.92]);
      if (novaCenter) {
        const k = 4.4;
        const tx = width * 0.52 - novaCenter[0] * k;
        const ty = height * 0.48 - novaCenter[1] * k;
        svg.call(zoom.transform, d3.zoomIdentity.translate(tx, ty).scale(k));
      }
    }

    // Compact, well-separated bottom legend bar
    const legendBar = svg.append("g")
      .attr("class", "m1-size-legend")
      .attr("transform", `translate(16, ${height - 16})`);

    legendBar.append("rect")
      .attr("x", -6)
      .attr("y", -11)
      .attr("width", 286)
      .attr("height", 18)
      .attr("rx", 4)
      .attr("fill", "rgba(252, 252, 253, 0.92)")
      .attr("stroke", "#e2e8f0")
      .attr("stroke-width", 0.6);

    const sampleMws = [50, 300, 1000, 2100];
    let cursorX = 2;

    legendBar.append("text")
      .attr("x", cursorX)
      .attr("y", 0.5)
      .attr("class", "m1-legend-title")
      .style("font-size", "6.5px")
      .text("Facility capacity:");
    cursorX += 58;

    sampleMws.forEach(mw => {
      const r = legendRScale(mw);
      const cx = cursorX + r;

      legendBar.append("circle")
        .attr("cx", cx)
        .attr("cy", -1.5)
        .attr("r", r)
        .attr("fill", "none")
        .attr("stroke", "#475569")
        .attr("stroke-width", 0.75);

      const label = mw >= 1000 ? `${(mw / 1000).toFixed(1)} GW` : `${mw} MW`;
      const textX = cx + r + 3.5;

      legendBar.append("text")
        .attr("x", textX)
        .attr("y", 0.5)
        .style("font-size", "6.5px")
        .text(label);

      cursorX = textX + 34;
    });

    svg.append("text")
      .attr("x", width - 16)
      .attr("y", height - 15.5)
      .attr("text-anchor", "end")
      .attr("class", "m1-zoom-hint")
      .style("font-size", "7px")
      .text("Scroll or drag to zoom · Click any circle for project details");
  }

  function renderProportionalVirginiaView() {
    const width = Math.max(680, Math.min(920, host.clientWidth || 820));
    const height = 430;

    const projection = d3.geoConicConformal()
      .parallels([37, 39])
      .rotate([78.5, 0])
      .fitExtent([[36, 26], [width - 36, height - 56]], vaStateMesh);

    const path = d3.geoPath(projection);
    const bounds = path.bounds(vaStateMesh);
    const minX = bounds[0][0];
    const minY = bounds[0][1];
    const maxX = bounds[1][0];
    const maxY = bounds[1][1];
    const stateW = maxX - minX;
    const stateH = maxY - minY;

    const svg = stage.append("svg")
      .attr("class", "m1-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Virginia silhouette filled proportionally by data center status");

    const clipId = `va-shape-clip-${Math.random().toString(36).slice(2, 8)}`;
    svg.append("defs")
      .append("clipPath")
      .attr("id", clipId)
      .append("path")
      .datum(vaStateMesh)
      .attr("d", path);

    svg.append("path")
      .datum(vaStateMesh)
      .attr("class", "m1-va-base")
      .attr("d", path);

    let accPct = 0;
    const segments = statusStats.map(s => {
      const share = fillMetric === "count" ? s.pctCount : s.pctMw;
      const x0 = minX + (accPct / 100) * stateW;
      const segW = (share / 100) * stateW;
      accPct += share;
      return {
        ...s,
        share,
        x0,
        segW
      };
    });

    const clippedG = svg.append("g")
      .attr("clip-path", `url(#${clipId})`);

    clippedG.append("g")
      .attr("class", "m1-fill-counties")
      .selectAll("path")
      .data(vaCounties.features)
      .join("path")
      .attr("d", path);

    const bands = clippedG.selectAll("rect.m1-fill-band")
      .data(segments)
      .join("rect")
      .attr("class", "m1-fill-band")
      .attr("x", d => d.x0)
      .attr("y", minY - 4)
      .attr("width", d => Math.max(0, d.segW))
      .attr("height", stateH + 8)
      .attr("fill", d => d.color)
      .on("pointerenter", function (event, d) {
        bands.style("fill-opacity", b => (b.status === d.status ? 0.96 : 0.65));
        hoverBubble
          .html(
            `<strong>${d.status}</strong><br>` +
            `${fmtInt(d.count)} projects (${d.pctCount.toFixed(1)}%)<br>` +
            `${fmtInt(d.mwSum)} MW (${d.pctMw.toFixed(1)}%)`
          )
          .style("opacity", 1);
        moveBubble(event.clientX, event.clientY);
      })
      .on("pointermove", event => moveBubble(event.clientX, event.clientY))
      .on("pointerleave", () => {
        bands.style("fill-opacity", 0.88);
        hideBubble();
      });

    clippedG.selectAll("line.m1-band-divider")
      .data(segments.slice(1))
      .join("line")
      .attr("class", "m1-band-divider")
      .attr("x1", d => d.x0)
      .attr("x2", d => d.x0)
      .attr("y1", minY - 4)
      .attr("y2", maxY + 4);

    svg.append("path")
      .datum(vaStateMesh)
      .attr("class", "m1-va-border-top")
      .attr("d", path);

    const axisY = maxY + 18;
    segments.forEach(d => {
      const midX = d.x0 + d.segW / 2;
      if (d.share >= 6) {
        svg.append("text")
          .attr("class", "m1-band-pct")
          .attr("x", midX)
          .attr("y", axisY)
          .attr("text-anchor", "middle")
          .style("fill", d.color)
          .text(`${d.status}: ${d.share.toFixed(1)}%`);
      } else {
        svg.append("text")
          .attr("class", "m1-band-pct m1-band-pct-small")
          .attr("x", maxX)
          .attr("y", axisY)
          .attr("text-anchor", "end")
          .style("fill", d.color)
          .text(`${d.status}: ${d.share.toFixed(1)}%`);
      }
    });
  }

  function renderAll() {
    btnPoints.classed("is-active", viewMode === "points");
    btnFill.classed("is-active", viewMode === "fill");

    kpiStrip.style("display", viewMode === "points" ? null : "none");

    kpiStrip.selectAll(".m1-kpi-card")
      .classed("is-active", function () {
        return viewMode === "points" && d3.select(this).attr("data-status") === statusFilter;
      });

    renderContextControls();
    stage.html("");

    if (viewMode === "points") {
      renderPointsView();
    } else {
      renderProportionalVirginiaView();
    }
  }

  renderAll();
}