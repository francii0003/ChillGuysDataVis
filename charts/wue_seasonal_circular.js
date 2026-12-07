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
    shortNote: "Radial annual cycle of onsite cooling water driven by local temperature and humidity."
  },
  {
    key: "WUE_Indirect(L/KWh)",
    label: "Indirect WUE · Power Grid",
    shortNote: "Radial annual cycle of offsite water intensity driven by the regional electricity mix."
  }
];

export const section = `<section class="chart-section" id="wue_seasonal_variant" aria-labelledby="wue_seasonal_variant-title">
      <div class="container">
        <h2 id="wue_seasonal_variant-title">How does WUE cycle around the year across US cities? (Circular view)</h2>
        <p class="chart-lede">Mapping the 12 months onto a full annual loop highlights the cyclical return of seasons for <strong>direct cooling water</strong> and the radial gap in <strong>indirect grid water</strong> across US cities.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-wue_seasonal_variant">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 13 Variant.</strong> Circular monthly WUE (<strong>L/kWh</strong>) across 4 US climate/grid profiles.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> OSF (2019-2023)</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Distance from the inner baseline ring encodes <strong>WUE (L/kWh)</strong> around the 12-month cycle (clockwise from <strong>Jan</strong> at top). Higher values mean more liters per kWh. Hover a curve or legend item to highlight its city. Click a curve for the nearest month’s WUE. Use <strong>Compare cities</strong> to build a selection shared across the WUE charts.
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-text">This circular chart encodes the exact same WUE values and city comparisons as <a href="#wue_seasonal">Figure 13</a>: nothing more, nothing less; just arranged as an annual loop.</p>
        </div>
        <div class="chart-text">
          <p><strong>How to read the chart:</strong> Each radial spoke is a month from <strong>Jan</strong> to <strong>Dec</strong> going clockwise, and distance from the inner ring outward represents higher <strong>WUE (L/kWh)</strong>. Hover a curve or legend item to highlight its city.</p>
          <p><strong>Going deeper next:</strong> Annual curves and monthly averages only tell part of the story. In <a href="#wue_distribution">the next chart</a>, we zoom in further to show the full distribution across US cities, revealing how wide the spread really is and how heavy the extremes get beyond a single average.</p>
        </div>
      </div>
    </section>`;

function hasNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-wue_seasonal_variant");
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

  const hud = root.append("div").attr("class", "fig13-hud fig13v-hud");

  const cityControls = createCityControls(hud, {
    allCities,
    featuredCities: activeFeatured,
    id: "fig13v-city-select",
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

  const legendEl = root.append("div").attr("class", "fig13-legend fig13v-legend");
  const subtitleNote = root.append("div").attr("class", "fig13-metric-note fig13v-metric-note");
  const stage = root.append("div").attr("class", "fig13v-stage wue-chart-stage");
  const details = createWueSeriesDetails(root, "wue_seasonal_circular");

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

    stage.html("");
    const size = 560;
    const cx = size / 2;
    const cy = size / 2;
    const innerR = 46;
    const outerR = 215;

    const scaleSeries = series.length ? series : buildSeriesForCities(activeFeatured);
    const allVals = scaleSeries.flatMap(s => s.points.map(p => p.value));
    const maxVal = allVals.length ? d3.max(allVals) * 1.08 : 1;

    const rScale = d3.scaleLinear()
      .domain([0, maxVal])
      .range([innerR, outerR])
      .nice();

    const angleForMonth = (mNum) => ((mNum - 1) / 12) * Math.PI * 2;

    const svg = stage.append("svg")
      .attr("class", "fig13v-svg")
      .attr("viewBox", `0 0 ${size} ${size}`)
      .attr("role", "group")
      .attr("aria-label", `Circular monthly ${metricObj.label} across US cities`);

    const g = svg.append("g").attr("transform", `translate(${cx},${cy})`);

    // Month spokes & labels
    MONTHS.forEach((mLabel, idx) => {
      const angle = angleForMonth(idx + 1);
      const x2 = Math.sin(angle) * outerR;
      const y2 = -Math.cos(angle) * outerR;
      const lx = Math.sin(angle) * (outerR + 20);
      const ly = -Math.cos(angle) * (outerR + 20);

      g.append("line")
        .attr("class", "fig13v-spoke")
        .attr("x1", Math.sin(angle) * innerR)
        .attr("y1", -Math.cos(angle) * innerR)
        .attr("x2", x2)
        .attr("y2", y2);

      g.append("text")
        .attr("class", "fig13v-month-label")
        .attr("x", lx)
        .attr("y", ly)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "central")
        .text(mLabel);
    });

    // Concentric WUE rings + radial scale labels
    const ticks = rScale.ticks(4);
    ticks.forEach((t, i) => {
      const r = rScale(t);
      g.append("circle")
        .attr("class", i === 0 ? "fig13v-ring is-base" : "fig13v-ring")
        .attr("r", r)
        .attr("fill", "none");

      if (t > 0) {
        g.append("text")
          .attr("class", "fig13v-ring-label")
          .attr("x", 4)
          .attr("y", -r - 2)
          .text(`${Number(t.toFixed(1))}`);
      }
    });

    const pointPosition = d => {
      const angle = angleForMonth(d.month);
      const radius = rScale(d.value);
      return [Math.sin(angle) * radius, -Math.cos(angle) * radius];
    };
    const radialLine = d3.lineRadial()
      .angle(d => angleForMonth(d.month))
      .radius(d => rScale(d.value))
      .curve(d3.curveCardinalClosed.tension(0.35));

    const seriesGroups = g.selectAll("g.fig13-series-group")
      .data(series, d => d.name)
      .join("g")
      .attr("class", "fig13-series-group")
      .attr("data-city", d => d.name);

    seriesGroups.each(function (s) {
      const group = d3.select(this);
      const cityStyle = style(s.name);

      group.append("path")
        .datum(s.points)
        .attr("class", "fig13-line")
        .attr("fill", "none")
        .attr("stroke", cityStyle.color)
        .attr("stroke-width", 2.35)
        .attr("d", radialLine);

      group.append("path")
        .datum(s.points)
        .attr("class", "fig13-line-hit")
        .attr("fill", "none")
        .attr("stroke", "transparent")
        .attr("stroke-width", 14)
        .attr("d", radialLine);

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
