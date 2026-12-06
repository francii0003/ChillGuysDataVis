const CSV_PATH = "data/15_temp_ridgeline.csv";

const FEATURED_CITIES = [
  "Fargo",
  "Miami",
  "New-York-City",
  "Seattle"
];

const SEASONS = ["All", "Winter", "Spring", "Summer", "Autumn"];

const PALETTE = {
  "Fargo": "#0d9488",
  "Miami": "#d97706",
  "New-York-City": "#be123c",
  "Seattle": "#0284c7"
};

export const section = `<section class="chart-section" id="temp_ridgeline" aria-labelledby="temp_ridgeline-title">
      <div class="container">
        <h2 id="temp_ridgeline-title">How do temperature regimes shape cooling water across the four cities?</h2>
        <p class="chart-lede">Ridgeline density curves of air temperature (<strong>°C</strong>) across the four focus cities: comparing warm constant regimes, wide seasonal swings, and why temperature alone does not explain every WUE difference.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-temp_ridgeline">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 15.</strong> Air temperature ridgeline distributions (<strong>°C</strong>) across four focus cities.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> OSF (2019-2023)</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Each row shows the estimated density of air temperature observations (<strong>°C</strong>) on a shared horizontal axis, with each ridge scaled to its own peak so regime shifts stay clear across <strong>Fargo</strong>, <strong>Miami</strong>, <strong>New-York-City</strong>, and <strong>Seattle</strong>. Hover a row to highlight; click to inspect summary stats and zero-WUE share (<code>15_temp_ridgeline.csv</code>).
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">Four<br>climate<br>regimes</p>
          <p class="takeaway-text"><strong>Miami</strong> stays warm year-round (median <strong>26.1°C</strong>) with steady high WUE, <strong>Fargo</strong> swings from deep cold (winter median <strong>-10.0°C</strong>, <strong>92.0%</strong> zero-WUE hours in winter) to warm summers (<strong>21.7°C</strong>), and <strong>Seattle</strong> keeps higher WUE than <strong>New-York-City</strong> despite cooler temperatures because far fewer hours drop to <strong>0.0</strong>.</p>
        </div>
        <div class="chart-text">
          <p><strong>Miami (always warm, consistently high WUE):</strong> With an annual median of <strong>26.1°C</strong> (IQR <strong>23.9–28.3°C</strong>) and even winter sitting around <strong>22.8°C</strong>, cooling demand rarely drops low enough for cold-air free cooling, matching the high, tight WUE values seen in <a href="#wue_seasonal">Figures 13</a> and <a href="#wue_distribution">14</a>.</p>
          <p><strong>Fargo (harsh cold vs. warm summer, wide WUE spread):</strong> Fargo is very cold in winter (median <strong>-10.0°C</strong>, Q1 <strong>-17.2°C</strong>) and still cool in spring (<strong>3.9°C</strong>) and autumn (<strong>7.8°C</strong>), before warming up in summer (median <strong>21.7°C</strong>, IQR <strong>17.8–25.6°C</strong>). Across the full year, <strong>38.6%</strong> of hours have <strong>0.0</strong> direct WUE (rising to <strong>92.0%</strong> in winter when cooling systems stay off or free-cool), explaining the wide spread in the boxplot.</p>
          <p><strong>New-York-City</strong> follows a classic continental seasonal arc (winter median <strong>3.9°C</strong>, summer <strong>25.0°C</strong>, annual <strong>13.9°C</strong>): frequent freezing temperatures allow dry operation for <strong>37.4%</strong> of winter hours (<strong>12.8%</strong> of the year), pulling its overall WUE down.<br><strong>Seattle</strong> is cooler on average (annual median <strong>11.1°C</strong>, summer <strong>17.8°C</strong>), yet its direct WUE is higher than NY's because its mild, humid maritime winters rarely drop below freezing, so evaporative cooling stays active almost year-round (only <strong>3.5%</strong> zero-WUE hours overall and <strong>8.5%</strong> in winter) under high relative humidity.</p>          
          <p><strong>The takeaway on water use:</strong> Water efficiency is never a single fixed number! It shifts with seasons, weather extremes, and how often systems can switch off evaporative cooling or lean on <em>free cooling</em>. A cold climate helps unlock <strong>0.0</strong> direct water hours, but real-world WUE also reflects local operating regimes and humidity rather than average air temperature alone.</p>
        </div>
      </div>
    </section>`;

function hasNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function parseNumArray(rawJson) {
  if (!rawJson) return [];
  try {
    const arr = JSON.parse(rawJson);
    return Array.isArray(arr) ? arr.map(Number).filter(hasNum) : [];
  } catch {
    return [];
  }
}

export async function render(sectionRoot) {
  const host = sectionRoot && sectionRoot.querySelector
    ? (sectionRoot.querySelector("#chart-temp_ridgeline") || sectionRoot)
    : document.querySelector("#chart-temp_ridgeline");

  if (!host) return;

  const raw = await d3.csv(CSV_PATH, d3.autoType);

  const rows = raw
    .filter(d =>
      d &&
      (!d.source || String(d.source).trim().toLowerCase() === "osf") &&
      d.city &&
      FEATURED_CITIES.includes(String(d.city).trim()) &&
      d.season
    )
    .map(d => {
      const xs = parseNumArray(d.x_json);
      const ds = parseNumArray(d.density_json);
      const len = Math.min(xs.length, ds.length);
      const points = [];
      for (let i = 0; i < len; i++) {
        points.push({ x: xs[i], y: Math.max(0, ds[i]) });
      }
      const maxDensity = d3.max(points, p => p.y) || 0;
      const peakX = hasNum(d.peak_x)
        ? Number(d.peak_x)
        : (points.length ? points.reduce((a, b) => (b.y > a.y ? b : a), points[0]).x : 0);

      return {
        city: String(d.city).trim(),
        season: String(d.season).trim(),
        count: hasNum(d.count) ? Number(d.count) : 0,
        q1: hasNum(d.q1) ? Number(d.q1) : 0,
        median: hasNum(d.median) ? Number(d.median) : 0,
        q3: hasNum(d.q3) ? Number(d.q3) : 0,
        mean: hasNum(d.mean) ? Number(d.mean) : 0,
        peakX,
        zeroWueShare: hasNum(d.zero_wue_share) ? Number(d.zero_wue_share) : null,
        maxDensity,
        points
      };
    })
    .filter(d => d.points.length > 1);

  let activeSeason = "All";
  let pinnedCity = null;

  host.innerHTML = "";
  const root = d3.select(host);

  const hud = root.append("div").attr("class", "fig13-hud");

  const seasonWrap = hud.append("div").attr("class", "fig13-city-filter");
  seasonWrap.append("label")
    .attr("for", "fig15-season-select")
    .attr("class", "fig13-filter-label")
    .text("Season:");

  const seasonSelect = seasonWrap.append("select")
    .attr("id", "fig15-season-select")
    .attr("class", "fig13-select");

  SEASONS.forEach(s => {
    seasonSelect.append("option")
      .attr("value", s)
      .text(s === "All" ? "All seasons" : s);
  });

  const subtitleNote = root.append("div")
    .attr("class", "fig13-metric-note")
    .text("Air temperature distribution (°C) across the four focus cities: colder regimes allow more zero-water free cooling, while warm regimes keep direct cooling active.");

  const legendEl = root.append("div").attr("class", "fig13-legend");
  const stage = root.append("div").attr("class", "fig15-stage");

  const hoverBubble = root.append("div")
    .attr("class", "fig09-hover-bubble fig15-hover-pill")
    .style("opacity", 0);

  const callout = root.append("div")
    .attr("class", "fig09-point-callout")
    .style("display", "none");

  function hideHoverBubble() {
    hoverBubble.style("opacity", 0);
  }

  function moveHoverBubble(clientX, clientY) {
    const rect = host.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - 170));
    const top = Math.max(8, Math.min(clientY - rect.top - 28, rect.height - 36));
    hoverBubble.style("left", `${left}px`).style("top", `${top}px`);
  }

  function closeCallout() {
    pinnedCity = null;
    callout.style("display", "none").html("");
  }

  function openCallout(d, clientX, clientY) {
    pinnedCity = d.city;
    hideHoverBubble();

    const zeroLine = d.zeroWueShare !== null
      ? `<div class="fig09-callout-water">Direct WUE at 0.0: <strong>${(d.zeroWueShare * 100).toFixed(1)}%</strong> · Hours: <strong>${d.count.toLocaleString()}</strong></div>`
      : `<div class="fig09-callout-water">Hours: <strong>${d.count.toLocaleString()}</strong></div>`;

    callout
      .style("display", "block")
      .html(
        `<div class="fig09-callout-head">` +
          `<strong>${d.city} (${d.season})</strong>` +
          `<span>Air Temp (°C)</span>` +
          `<button type="button" class="fig09-callout-close" aria-label="Close details">&times;</button>` +
        `</div>` +
        `<div>Peak: <strong>${d.peakX.toFixed(1)} °C</strong> · Median: <strong>${d.median.toFixed(1)} °C</strong></div>` +
        `<div>IQR (Q1–Q3): <strong>${d.q1.toFixed(1)} – ${d.q3.toFixed(1)} °C</strong> · Mean: <strong>${d.mean.toFixed(1)} °C</strong></div>` +
        zeroLine
      );

    callout.select(".fig09-callout-close").on("click", (ev) => {
      ev.stopPropagation();
      closeCallout();
    });

    const rect = host.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - 290));
    const top = Math.max(8, Math.min(clientY - rect.top - 24, rect.height - 120));
    callout.style("left", `${left}px`).style("top", `${top}px`);
  }

  if (sectionRoot && sectionRoot._fig15DocClick) {
    document.removeEventListener("click", sectionRoot._fig15DocClick);
  }
  const docClickHandler = (ev) => {
    if (!host.contains(ev.target) && pinnedCity) {
      closeCallout();
    }
  };
  if (sectionRoot) {
    sectionRoot._fig15DocClick = docClickHandler;
  }
  document.addEventListener("click", docClickHandler);

  function getCityColor(cityName) {
    return PALETTE[cityName] || "#0284c7";
  }

  function updateChart() {
    seasonSelect.property("value", activeSeason);

    const metricRows = FEATURED_CITIES
      .map(c => rows.find(r => r.city === c && r.season === activeSeason))
      .filter(Boolean);

    if (pinnedCity && !metricRows.some(d => d.city === pinnedCity)) {
      closeCallout();
    }

    stage.html("");
    if (!metricRows.length) {
      stage.append("p").attr("class", "chart-placeholder").text("No temperature ridgeline data available for this selection.");
      return;
    }

    const margin = { top: 16, right: 156, bottom: 42, left: 112 };
    const totalW = Math.max(680, Math.min(920, host.clientWidth || 780));
    const rowStep = 86;
    const totalH = margin.top + margin.bottom + metricRows.length * rowStep;
    const innerW = totalW - margin.left - margin.right;
    const innerH = totalH - margin.top - margin.bottom;

    const allX = metricRows.flatMap(r => r.points.map(p => p.x));
    const rawMin = d3.min(allX) ?? -30;
    const rawMax = d3.max(allX) ?? 40;
    const domMin = Math.max(-45, Math.floor(rawMin / 5) * 5);
    const domMax = Math.min(50, Math.ceil(rawMax / 5) * 5);

    const xScale = d3.scaleLinear()
      .domain([domMin, domMax > domMin ? domMax : domMin + 40])
      .range([0, innerW])
      .clamp(true);

    const yBand = d3.scaleBand()
      .domain(metricRows.map(r => r.city))
      .range([0, innerH])
      .paddingInner(0.22)
      .paddingOuter(0.14);

    const svg = stage.append("svg")
      .attr("class", "fig15-svg")
      .attr("viewBox", `0 0 ${totalW} ${totalH}`)
      .attr("role", "img")
      .attr("aria-label", "Ridgeline air temperature plot (°C) across four focus cities");

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const xTicks = xScale.ticks(6);

    g.append("g")
      .attr("class", "fig15-grid")
      .selectAll("line")
      .data(xTicks)
      .join("line")
      .attr("x1", t => xScale(t))
      .attr("x2", t => xScale(t))
      .attr("y1", 0)
      .attr("y2", innerH);

    g.append("g")
      .attr("class", "fig15-axis fig15-x-axis")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale).tickValues(xTicks).tickFormat(t => `${Math.round(t)}°C`));

    g.append("text")
      .attr("class", "fig15-x-label")
      .attr("x", innerW / 2)
      .attr("y", innerH + 34)
      .attr("text-anchor", "middle")
      .text("Air Temperature (°C)");

    const ridgeGroups = g.selectAll("g.fig15-ridge")
      .data(metricRows, d => d.city)
      .join("g")
      .attr("class", "fig15-ridge")
      .attr("data-city", d => d.city)
      .attr("transform", d => `translate(0,${yBand(d.city) + yBand.bandwidth()})`);

    ridgeGroups.each(function (d) {
      const grp = d3.select(this);
      const col = getCityColor(d.city);
      const crestH = Math.max(38, yBand.bandwidth() * 0.88);
      const localMax = d.maxDensity > 0 ? d.maxDensity : 1;

      const yLocal = d3.scaleLinear()
        .domain([0, localMax])
        .range([0, -crestH]);

      grp.append("line")
        .attr("class", "fig15-baseline")
        .attr("x1", 0)
        .attr("x2", innerW)
        .attr("y1", 0)
        .attr("y2", 0);

      grp.append("text")
        .attr("class", "fig15-city-label")
        .attr("x", -12)
        .attr("y", -crestH * 0.36)
        .attr("text-anchor", "end")
        .attr("dy", "0.32em")
        .text(d.city);

      const areaGen = d3.area()
        .x(p => xScale(p.x))
        .y0(0)
        .y1(p => yLocal(p.y))
        .curve(d3.curveMonotoneX);

      grp.append("path")
        .attr("class", "fig15-area")
        .attr("d", areaGen(d.points));

      const lineGen = d3.line()
        .x(p => xScale(p.x))
        .y(p => yLocal(p.y))
        .curve(d3.curveMonotoneX);

      grp.append("path")
        .attr("class", "fig15-curve")
        .attr("d", lineGen(d.points));

      grp.append("text")
        .attr("class", "fig15-side-note")
        .attr("x", innerW + 12)
        .attr("y", -crestH * 0.36)
        .attr("dy", "0.32em")
        .text(`peak ~${d.peakX.toFixed(0)}°C · med ${d.median.toFixed(0)}°C`);

      grp.append("rect")
        .attr("class", "fig15-hit")
        .attr("x", -margin.left)
        .attr("width", innerW + margin.left + margin.right)
        .attr("y", -yBand.bandwidth() - 4)
        .attr("height", yBand.bandwidth() + 8)
        .attr("fill", "transparent")
        .on("pointerenter", (event) => {
          setHoverCity(d.city);
          if (pinnedCity !== d.city) {
            hoverBubble.text(d.city).style("opacity", 1);
            moveHoverBubble(event.clientX, event.clientY);
          }
        })
        .on("pointermove", (event) => {
          if (pinnedCity !== d.city) {
            moveHoverBubble(event.clientX, event.clientY);
          }
        })
        .on("pointerleave", () => {
          setHoverCity(null);
          hideHoverBubble();
        })
        .on("click", (event) => {
          event.stopPropagation();
          if (pinnedCity === d.city) {
            closeCallout();
          } else {
            openCallout(d, event.clientX, event.clientY);
          }
        });

      grp.select("path.fig15-area").style("fill", col);
      grp.select("path.fig15-curve").style("stroke", col);
    });

    legendEl.html("");
    const legendItems = legendEl.selectAll("span.fig13-legend-item.is-fg")
      .data(metricRows, d => d.city)
      .join("span")
      .attr("class", "fig13-legend-item is-fg")
      .attr("data-city", d => d.city)
      .on("pointerenter", (_, d) => setHoverCity(d.city))
      .on("pointerleave", () => setHoverCity(null));

    legendItems.append("span")
      .attr("class", "fig13-swatch")
      .style("background-color", d => getCityColor(d.city));

    legendItems.append("span").text(d => d.city);

    function setHoverCity(hoveredName) {
      const hasHover = Boolean(hoveredName);

      ridgeGroups.each(function (d) {
        const grp = d3.select(this);
        const focused = hasHover && d.city === hoveredName;
        const dimmed = hasHover && d.city !== hoveredName;
        const col = dimmed ? "#cbd5e1" : getCityColor(d.city);

        grp.select("path.fig15-area")
          .style("fill", col)
          .style("fill-opacity", focused ? 0.34 : (dimmed ? 0.08 : 0.22));

        grp.select("path.fig15-curve")
          .style("stroke", col)
          .style("stroke-width", focused ? "2.7px" : "2.1px")
          .style("opacity", dimmed ? 0.35 : 1);

        grp.select("text.fig15-city-label")
          .classed("is-focused", focused)
          .classed("is-dimmed", dimmed);

        grp.select("text.fig15-side-note")
          .classed("is-focused", focused)
          .classed("is-dimmed", dimmed);
      });

      legendItems
        .classed("is-dimmed", d => hasHover && d.city !== hoveredName)
        .classed("is-focused", d => hasHover && d.city === hoveredName);
    }

    setHoverCity(null);
  }

  seasonSelect.on("change", function () {
    activeSeason = this.value;
    closeCallout();
    updateChart();
  });

  updateChart();
}