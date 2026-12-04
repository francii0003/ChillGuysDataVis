const CSV_PATH = "data/13_wue_seasonal.csv";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

// 4 representative climate/grid profiles:
// - Miami: consistently warm/humid year-round (high direct cooling WUE even in winter)
// - Seattle: mild marine climate on direct WUE, but very high indirect WUE on a hydro-heavy grid
// - Fargo: extreme seasonal swing (near-zero direct WUE in freezing winter, high in summer)
// - New-York-City: urban East Coast profile with elevated indirect grid WUE
const FEATURED_CITIES = [
  "Miami",
  "Seattle",
  "Fargo",
  "New-York-City"
];

const METRICS = [
  {
    key: "WUE_FixedApproachDirect(L/KWh)",
    label: "Direct WUE · Climate",
    shortNote: "Onsite cooling water driven by local temperature and wet-bulb humidity."
  },
  {
    key: "WUE_Indirect(L/KWh)",
    label: "Indirect WUE · Power Grid",
    shortNote: "Offsite water intensity driven by the regional electricity generation mix."
  }
];

const PALETTE = [
  "#d97706", // Miami — warm/humid year-round
  "#0284c7", // Seattle — mild climate, hydro-heavy grid
  "#0d9488", // Fargo — freezing winter to hot summer swing
  "#be123c"  // New-York-City — high indirect grid WUE
];

export const section = `<section class="chart-section" id="wue_seasonal" aria-labelledby="wue_seasonal-title">
      <div class="container">
        <h2 id="wue_seasonal-title">How does water efficiency (WUE) shift across seasons and US cities?</h2>
        <p class="chart-lede">The same <strong>1 kWh</strong> does not have a fixed water footprint: local weather governs <strong>direct cooling water</strong> across seasons, while the regional power mix governs <strong>indirect electricity water</strong>. The two often point in opposite directions.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-wue_seasonal">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 13.</strong> Monthly Water Usage Effectiveness (<strong>WUE, L/kWh</strong>) across 4 contrasting US climate/grid profiles.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> OSF (2019-2023)</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Higher <strong>WUE (L/kWh)</strong> means more liters of water consumed per kilowatt-hour. <br>The 4 default cities represent distinct seasonal and grid regimes (<strong>Miami</strong>: warm/humid year-round; <strong>Seattle</strong>: mild marine climate but high indirect grid WUE; <strong>Fargo</strong>: harsh winter-to-summer swing; <strong>New York City</strong>: elevated indirect grid WUE). <br>Data were aggregated from the full <strong>OSF_Water</strong> dataset via a processing script covering hourly records from <strong>January 2019 to December 2023</strong> (5 years across 58 US cities). <br>Hover any line or legend item to isolate it, or select any city in the dropdown to compare it against all other US cities.
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">4</p>
          <p class="takeaway-text">representative cities show how water per kWh shifts across seasons and power grids. <br>In the text below we explain each city&rsquo;s pattern in detail and why those values occur.</p>
        </div>
        <div class="chart-text">
          <p><strong>Direct WUE (climate &amp; season) vs. Indirect WUE (power grid):</strong> Higher <strong>WUE (L/kWh)</strong> means more liters of water per kilowatt-hour. Direct water reflects onsite cooling under local temperature and humidity across the year, while indirect water reflects off-site electricity generation in the regional grid.</p>
          <p><strong>Miami</strong> stays warm and humid year-round, keeping direct WUE high across all months (<strong>1.62–1.69 L/kWh</strong>), while a low indirect WUE (<strong>1.04–1.13 L/kWh</strong>) means its regional electricity supply carries a comparatively light off-site water footprint per kWh. <br>By contrast, <strong>Fargo</strong> swings sharply from freezing winters (<strong>0.04 L/kWh</strong> direct in January) to hot summers (<strong>1.63 L/kWh</strong> in July), while its indirect WUE stays moderate around <strong>1.75–2.01 L/kWh</strong>: higher than Miami, yet well below high-indirect grids like New York City or Seattle.</p>          
          <p><strong>Seattle</strong> combines mild temperatures (<strong>1.16–1.61 L/kWh</strong> direct) with a high indirect WUE (<strong>7.67–12.34 L/kWh</strong>), meaning the power mix supplying that region carries a much heavier off-site water footprint per kWh, for example where hydroelectric reservoirs experience water evaporation alongside regional generation. <br><strong>New York City</strong> shows a seasonal direct curve (<strong>0.74–1.67 L/kWh</strong>) alongside elevated indirect grid water (<strong>5.03–6.79 L/kWh</strong>), reflecting higher off-site water intensity in its regional electricity supply compared to Miami or Fargo and showing why timing and location involve real trade-offs.</p>        
          <p>Before moving on a new questions, <a href="#wue_seasonal_variant">the next chart</a> shows this same pattern as a <strong>circular line chart</strong>: a natural fit because seasons form a closed cycle where December sits right next to January.</p>
          </div>
      </div>
    </section>`;

function hasNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-wue_seasonal");
  const raw = await d3.csv(CSV_PATH, d3.autoType);

  const rows = raw
    .filter(d => d && (!d.source || String(d.source).trim().toLowerCase() === "osf") && d.series && hasNum(Number(d.month)))
    .map(d => ({
      city: String(d.series).trim(),
      month: Number(d.month),
      values: Object.fromEntries(
        METRICS.map(m => [m.key, hasNum(d[m.key]) ? Number(d[m.key]) : null])
      )
    }))
    .filter(d => d.month >= 1 && d.month <= 12);

  const allCities = Array.from(new Set(rows.map(r => r.city))).sort((a, b) => a.localeCompare(b));
  const featured = FEATURED_CITIES.filter(c => allCities.includes(c));
  const activeFeatured = featured.length ? featured : allCities.slice(0, 4);

  let activeMetric = METRICS[0].key;
  let selectedCity = "__featured__";

  frame.innerHTML = "";
  const root = d3.select(frame);

  const hud = root.append("div").attr("class", "fig13-hud");

  const metricGroup = hud.append("div")
    .attr("class", "fig13-controls")
    .attr("role", "group")
    .attr("aria-label", "WUE component selector");

  const metricButtons = METRICS.map(m =>
    metricGroup.append("button")
      .attr("type", "button")
      .attr("class", "fig13-btn")
      .attr("data-metric", m.key)
      .text(m.label)
  );

  const cityFilterWrap = hud.append("div").attr("class", "fig13-city-filter");
  cityFilterWrap.append("label")
    .attr("for", "fig13-city-select")
    .attr("class", "fig13-filter-label")
    .text("Cities:");

  const citySelect = cityFilterWrap.append("select")
    .attr("id", "fig13-city-select")
    .attr("class", "fig13-select");

  citySelect.append("option")
    .attr("value", "__featured__")
    .text(`4 climate profiles (${activeFeatured.join(", ")})`);

  allCities.forEach(c => {
    citySelect.append("option")
      .attr("value", c)
      .text(`${c} vs. all other cities`);
  });

  const subtitleNote = root.append("div").attr("class", "fig13-metric-note");
  const legendEl = root.append("div").attr("class", "fig13-legend");
  const stage = root.append("div").attr("class", "fig13-stage");
  const tooltip = root.append("div")
    .attr("class", "chart-tooltip fig09-hover-bubble")
    .style("opacity", 0);

  function buildSeriesForCities(cityList) {
    return cityList.map(name => {
      const byMonth = new Map(
        rows
          .filter(r => r.city === name && hasNum(r.values[activeMetric]))
          .map(r => [r.month, r.values[activeMetric]])
      );
      const points = MONTHS.map((mLabel, idx) => {
        const mNum = idx + 1;
        const val = byMonth.has(mNum) ? byMonth.get(mNum) : null;
        return { month: mNum, monthLabel: mLabel, value: val, city: name };
      }).filter(p => hasNum(p.value));

      return { name, points };
    }).filter(s => s.points.length > 0);
  }

  function updateChart() {
    const metricObj = METRICS.find(m => m.key === activeMetric) || METRICS[0];
    metricButtons.forEach(b => b.attr("aria-pressed", b.attr("data-metric") === activeMetric));
    subtitleNote.text(metricObj.shortNote);

    const isSingleFocus = selectedCity !== "__featured__";
    const foregroundCities = isSingleFocus ? [selectedCity] : activeFeatured;
    const backgroundCities = isSingleFocus ? allCities.filter(c => c !== selectedCity) : [];

    const fgSeries = buildSeriesForCities(foregroundCities);
    const bgSeries = buildSeriesForCities(backgroundCities);

    const colorScale = d3.scaleOrdinal()
      .domain(isSingleFocus ? [selectedCity] : activeFeatured)
      .range(PALETTE);

    // Build stage first so hover handlers can target both SVG groups and legend items
    stage.html("");
    const width = 960;
    const height = 410;
    const margin = { top: 20, right: 28, bottom: 42, left: 60 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const visibleSeries = [...bgSeries, ...fgSeries];
    const allVals = visibleSeries.flatMap(s => s.points.map(p => p.value));
    const yMax = allVals.length ? d3.max(allVals) * 1.1 : 1;

    const xScale = d3.scalePoint()
      .domain(MONTHS)
      .range([0, innerW])
      .padding(0.22);

    const yScale = d3.scaleLinear()
      .domain([0, yMax])
      .range([innerH, 0])
      .nice();

    const svg = stage.append("svg")
      .attr("class", "fig13-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", `Monthly ${metricObj.label} across US cities`);

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const yTicks = yScale.ticks(6);
    g.append("g")
      .selectAll("line.gridline")
      .data(yTicks)
      .join("line")
      .attr("class", "gridline")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", d => yScale(d))
      .attr("y2", d => yScale(d));

    g.append("g")
      .attr("class", "axis axis-y")
      .call(d3.axisLeft(yScale).tickValues(yTicks));

    g.append("g")
      .attr("class", "axis axis-x")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale));

    g.append("text")
      .attr("class", "axis-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -44)
      .attr("text-anchor", "middle")
      .text("WUE (L / kWh)");

    const lineGen = d3.line()
      .x(d => xScale(d.monthLabel))
      .y(d => yScale(d.value));

    bgSeries.forEach(s => {
      g.append("path")
        .datum(s.points)
        .attr("class", "fig13-line is-bg")
        .attr("fill", "none")
        .attr("stroke", "#cbd5e1")
        .attr("stroke-width", 1.2)
        .attr("opacity", 0.55)
        .attr("d", lineGen);
    });

    const seriesGroups = g.selectAll("g.fig13-series-group")
      .data(fgSeries, d => d.name)
      .join("g")
      .attr("class", "fig13-series-group")
      .attr("data-city", d => d.name);

    seriesGroups.each(function (s) {
      const group = d3.select(this);
      const strokeCol = colorScale(s.name);

      // Visible line
      group.append("path")
        .datum(s.points)
        .attr("class", "fig13-line")
        .attr("fill", "none")
        .attr("stroke", strokeCol)
        .attr("stroke-width", isSingleFocus ? 3 : 2.35)
        .attr("d", lineGen);

      // Wide transparent hit-area so hovering anywhere along the line focuses that city
      group.append("path")
        .datum(s.points)
        .attr("class", "fig13-line-hit")
        .attr("fill", "none")
        .attr("stroke", "transparent")
        .attr("stroke-width", 14)
        .attr("d", lineGen)
        .on("pointerenter", () => setHoverCity(s.name))
        .on("pointerleave", () => setHoverCity(null));

      // Data dots
      group.selectAll("circle.fig13-dot")
        .data(s.points)
        .join("circle")
        .attr("class", "fig13-dot")
        .attr("cx", d => xScale(d.monthLabel))
        .attr("cy", d => yScale(d.value))
        .attr("r", isSingleFocus ? 4.4 : 3.6)
        .attr("fill", strokeCol)
        .on("pointerenter", (event, d) => {
          setHoverCity(d.city);
          const rect = frame.getBoundingClientRect();
          tooltip
            .text(`${d.city} · ${d.monthLabel}: ${d.value.toFixed(2)} L/kWh`)
            .style("left", `${Math.max(8, Math.min(event.clientX - rect.left + 10, rect.width - 230))}px`)
            .style("top", `${Math.max(8, event.clientY - rect.top - 28)}px`)
            .style("opacity", 1);
        })
        .on("pointermove", (event) => {
          const rect = frame.getBoundingClientRect();
          tooltip
            .style("left", `${Math.max(8, Math.min(event.clientX - rect.left + 10, rect.width - 230))}px`)
            .style("top", `${Math.max(8, event.clientY - rect.top - 28)}px`);
        })
        .on("pointerleave", () => {
          setHoverCity(null);
          tooltip.style("opacity", 0);
        });
    });

    // Legend
    legendEl.html("");
    const legendItems = legendEl.selectAll("span.fig13-legend-item.is-fg")
      .data(fgSeries, d => d.name)
      .join("span")
      .attr("class", "fig13-legend-item is-fg")
      .attr("data-city", d => d.name)
      .on("pointerenter", (_, d) => setHoverCity(d.name))
      .on("pointerleave", () => setHoverCity(null));

    legendItems.append("span")
      .attr("class", "fig13-swatch")
      .style("background-color", d => colorScale(d.name));

    legendItems.append("span").text(d => d.name);

    if (isSingleFocus && bgSeries.length) {
      const bgItem = legendEl.append("span").attr("class", "fig13-legend-item is-muted");
      bgItem.append("span")
        .attr("class", "fig13-swatch")
        .style("background-color", "#cbd5e1");
      bgItem.append("span").text(`All other ${bgSeries.length} US cities`);
    }

    function setHoverCity(hoveredName) {
      if (isSingleFocus) return; // Already isolated against grey background

      const hasHover = Boolean(hoveredName);

      seriesGroups
        .classed("is-dimmed", d => hasHover && d.name !== hoveredName)
        .classed("is-focused", d => hasHover && d.name === hoveredName);

      seriesGroups.each(function (d) {
        const group = d3.select(this);
        const focused = hasHover && d.name === hoveredName;
        const dimmed = hasHover && d.name !== hoveredName;
        if (focused) group.raise();

        group.select("path.fig13-line")
          .attr("stroke", dimmed ? "#cbd5e1" : colorScale(d.name))
          .attr("stroke-width", focused ? 3.2 : 2.35)
          .attr("opacity", dimmed ? 0.55 : 1);

        group.selectAll("circle.fig13-dot")
          .attr("fill", dimmed ? "#cbd5e1" : colorScale(d.name))
          .attr("opacity", dimmed ? 0.55 : 1);
      });

      legendItems
        .classed("is-dimmed", d => hasHover && d.name !== hoveredName)
        .classed("is-focused", d => hasHover && d.name === hoveredName);
    }
  }

  metricButtons.forEach(btn => {
    btn.on("click", () => {
      activeMetric = btn.attr("data-metric");
      updateChart();
    });
  });

  citySelect.on("change", function () {
    selectedCity = this.value;
    updateChart();
  });

  updateChart();
}