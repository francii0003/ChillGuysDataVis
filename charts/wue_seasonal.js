import { createCityControls, FEATURED_CITIES } from "./wue_city_comparison.js";
import { createWueSeriesDetails } from "./wue_series_details.js";

const CSV_PATH = "data/13_wue_seasonal.csv";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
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
                Higher <strong>WUE (L/kWh)</strong> means more liters of water consumed per kilowatt-hour. <br>The 4 default cities represent distinct seasonal and grid regimes (<strong>Miami</strong>: warm/humid year-round; <strong>Seattle</strong>: mild marine climate but high indirect grid WUE; <strong>Fargo</strong>: harsh winter-to-summer swing; <strong>New York City</strong>: elevated indirect grid WUE). <br>Data were aggregated from the full <strong>OSF_Water</strong> dataset via a processing script covering hourly records from <strong>January 2019 to December 2023</strong> (5 years across 58 US cities). <br>Hover a line or legend item to highlight its city. Click a line for the nearest month’s WUE. Use <strong>Compare cities</strong> to add up to four cities across the WUE charts.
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

  frame.innerHTML = "";
  const root = d3.select(frame);

  const hud = root.append("div").attr("class", "fig13-hud");

  const cityControls = createCityControls(hud, {
    allCities,
    featuredCities: activeFeatured,
    id: "fig13-city-select",
    onChange: updateChart
  });

  const metricGroup = root.append("div")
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

  const subtitleNote = root.append("div").attr("class", "fig13-metric-note");
  const legendEl = root.append("div").attr("class", "fig13-legend");
  const stage = root.append("div").attr("class", "fig13-stage wue-chart-stage");
  const details = createWueSeriesDetails(root, "wue_seasonal");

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

    const { cities, style } = cityControls.selection();
    const series = buildSeriesForCities(cities);
    details.reset();

    // Build stage first so hover handlers can target both SVG groups and legend items
    stage.html("");
    const width = 960;
    const height = 410;
    const margin = { top: 20, right: 28, bottom: 42, left: 60 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const scaleSeries = series.length ? series : buildSeriesForCities(activeFeatured);
    const allVals = scaleSeries.flatMap(s => s.points.map(p => p.value));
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
      .attr("role", "group")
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

    const pointPosition = d => [xScale(d.monthLabel), yScale(d.value)];
    const lineGen = d3.line()
      .x(d => xScale(d.monthLabel))
      .y(d => yScale(d.value));

    const seriesGroups = g.selectAll("g.fig13-series-group")
      .data(series, d => d.name)
      .join("g")
      .attr("class", "fig13-series-group")
      .attr("data-city", d => d.name);

    seriesGroups.each(function (s) {
      const group = d3.select(this);
      const cityStyle = style(s.name);

      // Visible line
      group.append("path")
        .datum(s.points)
        .attr("class", "fig13-line")
        .attr("fill", "none")
        .attr("stroke", cityStyle.color)
        .attr("stroke-width", 2.35)
        .attr("d", lineGen);

      // Wide transparent hit-area so hovering anywhere along the line focuses that city
      group.append("path")
        .datum(s.points)
        .attr("class", "fig13-line-hit")
        .attr("fill", "none")
        .attr("stroke", "transparent")
        .attr("stroke-width", 14)
        .attr("d", lineGen);

      // Data dots
      group.selectAll("path.fig13-dot")
        .data(s.points)
        .join("path")
        .attr("class", "fig13-dot")
        .attr("d", cityStyle.symbol)
        .attr("transform", d => `translate(${pointPosition(d).join(",")})`)
        .attr("fill", cityStyle.color);
    });

    details.bind(seriesGroups, {
      highlight: setHoverCity,
      position: pointPosition,
      metricLabel: metricObj.label
    });

    // Legend
    legendEl.html("");
    const legendItems = legendEl.selectAll("span.fig13-legend-item.is-fg")
      .data(series, d => d.name)
      .join("span")
      .attr("class", "fig13-legend-item is-fg")
      .attr("data-city", d => d.name)
      .on("pointerenter", (_, d) => setHoverCity(d.name))
      .on("pointerleave", () => setHoverCity(null));

    cityControls.decorateLegend(legendItems, d => d.name);
    cityControls.showEmptyState(stage);

    function setHoverCity(hoveredName) {
      const active = Boolean(hoveredName);
      seriesGroups.classed("is-dimmed", d => active && d.name !== hoveredName);
      seriesGroups.filter(d => d.name === hoveredName).raise();
      seriesGroups.each(function (d) {
        d3.select(this).select("path.fig13-line")
          .attr("stroke-width", d.name === hoveredName ? 3.2 : active ? 1.8 : 2.35);
      });
      legendItems
        .classed("is-focused", d => d.name === hoveredName)
        .classed("is-dimmed", d => active && d.name !== hoveredName);
    }
  }

  metricButtons.forEach(btn => {
    btn.on("click", () => {
      activeMetric = btn.attr("data-metric");
      updateChart();
    });
  });

  updateChart();
}
