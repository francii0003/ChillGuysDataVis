import { cityLabel, createCityControls, FEATURED_CITIES } from "./wue_city_comparison.js";

const CSV_PATH = "data/14_wue_distribution.csv";

// 4 representative US climate/grid profiles from the narrative
const METRICS = [
  {
    key: "direct",
    label: "Direct WUE · Climate",
    shortNote: "Spread of onsite cooling WUE (L/kWh): wide boxes where cold weather brings frequent 0.0 L/kWh free-cooling values vs. tight high boxes in warm/humid hubs."
  },
  {
    key: "indirect",
    label: "Indirect WUE · Power Grid",
    shortNote: "Spread of off-site grid WUE (L/kWh): regional power generation shapes both central values and dispersion across observations."
  }
];

export const section = `<section class="chart-section" id="wue_distribution" aria-labelledby="wue_distribution-title">
      <div class="container">
        <h2 id="wue_distribution-title">Beyond the average: how wide is WUE spread and how heavy are the extremes?</h2>
        <p class="chart-lede">A central value or average hides overall dispersion: boxplots show median, interquartile range (<strong>Q1–Q3</strong>), mean, and <strong>1.5&times;IQR</strong> whisker fences across US cities.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-wue_distribution">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 14.</strong> WUE distribution and spread (<strong>L/kWh</strong>) across US cities.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> OSF (2019-2023)</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Each box spans the interquartile range from <strong>Q1</strong> (25th percentile) to <strong>Q3</strong> (75th percentile), with a bold line at the <strong>median</strong>, a diamond marker for the <strong>mean</strong>, and whiskers extending to the <strong>1.5&times;IQR</strong> fences (extreme outlier dots hidden for visual clarity). Hover to see the city name; click a city column to inspect full statistics. <br>Summary statistics were extracted from the <strong>OSF_Water</strong> dataset via a processing script that computed quartiles, means, and fences per city and metric, then merged them into a single table (<code>14_wue_distribution.csv</code>).
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">Beyond mean<strong class="takeaway-subfigure">Spread &amp; regimes across US cities</strong></p>
          <p class="takeaway-text">A single average hides how WUE is dispersed across climates and grids: from zero-water <strong>free cooling</strong> in cold conditions to tightly packed high boxes in warm hubs like <strong>Miami</strong> and broad off-site grid ranges in regions like <strong>Seattle</strong>.</p>
        </div>
        <div class="chart-text">
          <p><strong>What the boxplot shows:</strong> Each box spans the interquartile range (<strong>Q1–Q3</strong>, the central 50% of observations), with the bold line at the <strong>median</strong>, the diamond at the <strong>mean</strong>, and whiskers at the <strong>1.5&times;IQR</strong> fences. Note that this chart shows overall dispersion across the series rather than variations by specific hour of the day, though weather, seasonal, or time-of-day shifts can contribute to that spread.</p>
          <p><strong>Why Fargo's box is so wide on Direct WUE:</strong> The dataset contains many <strong>0.0 L/kWh</strong> values. When outdoor temperatures are low enough for <em>free cooling</em> (cold weather/winter conditions), direct evaporative cooling is not needed and WUE drops to <strong>0.0</strong>, while warmer periods push values higher. That mix of zeros and active cooling stretches the box and pulls the mean below the median across ~39,600 observations (about <strong>4.5 years</strong> of data).</p>
          <p><strong>Where this leads next:</strong> If outdoor temperature drives so much of that spread, and keeps <strong>Miami</strong> steadily high, what happens in a city that stays cool like <strong>Seattle</strong>? In <a href="#temp_ridgeline">Figure 15</a> we map out the temperature distributions (<strong>°C</strong>) behind these four regimes, including a surprise with <strong>Seattle</strong> that temperature alone doesn't explain.</p>
        </div>
      </div>
    </section>`;

function hasNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-wue_distribution");
  const raw = await d3.csv(CSV_PATH, d3.autoType);

  const rows = raw
    .filter(d =>
      d &&
      (!d.source || String(d.source).trim().toLowerCase() === "osf") &&
      d.city &&
      d.metric &&
      hasNum(d.median) &&
      hasNum(d.q1) &&
      hasNum(d.q3)
    )
    .map(d => ({
      city: String(d.city).trim(),
      metric: String(d.metric).trim().toLowerCase(),
      count: hasNum(d.count) ? Number(d.count) : 0,
      min: hasNum(d.min) ? Number(d.min) : Number(d.q1),
      q1: Number(d.q1),
      median: Number(d.median),
      q3: Number(d.q3),
      max: hasNum(d.max) ? Number(d.max) : Number(d.q3),
      mean: hasNum(d.mean) ? Number(d.mean) : Number(d.median),
      iqr: hasNum(d.iqr) ? Number(d.iqr) : Math.max(0, Number(d.q3) - Number(d.q1)),
      lowerFence: hasNum(d.lower_fence) ? Number(d.lower_fence) : Number(d.min ?? d.q1),
      upperFence: hasNum(d.upper_fence) ? Number(d.upper_fence) : Number(d.max ?? d.q3)
    }));

  const allCities = Array.from(new Set(rows.map(r => r.city))).sort((a, b) => a.localeCompare(b));
  const featured = FEATURED_CITIES.filter(c => allCities.includes(c));
  const activeFeatured = featured.length ? featured : allCities.slice(0, 4);

  let activeMetric = METRICS[0].key;
  let pinnedCity = null;

  frame.innerHTML = "";
  const root = d3.select(frame);

  const hud = root.append("div").attr("class", "fig13-hud");

  const cityControls = createCityControls(hud, {
    allCities,
    featuredCities: activeFeatured,
    id: "fig14-city-select",
    onChange: updateChart
  });

  const metricGroup = root.append("div")
    .attr("class", "fig13-controls")
    .attr("role", "group")
    .attr("aria-label", "WUE metric selector");

  const metricButtons = METRICS.map(m =>
    metricGroup.append("button")
      .attr("type", "button")
      .attr("class", "fig13-btn")
      .attr("data-metric", m.key)
      .text(m.label)
  );

  const subtitleNote = root.append("div").attr("class", "fig13-metric-note");
  const legendEl = root.append("div").attr("class", "fig13-legend");
  const stage = root.append("div").attr("class", "fig14-stage wue-chart-stage");

  // Hover pill (city name only) + Click callout (Figure 9 style)
  const hoverBubble = root.append("div")
    .attr("class", "fig09-hover-bubble fig14-hover-pill")
    .style("opacity", 0);

  const callout = root.append("div")
    .attr("class", "fig09-point-callout")
    .style("display", "none");

  function hideHoverBubble() {
    hoverBubble.style("opacity", 0);
  }

  function moveHoverBubble(clientX, clientY) {
    const rect = frame.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - 170));
    const top = Math.max(8, Math.min(clientY - rect.top - 28, rect.height - 36));
    hoverBubble.style("left", `${left}px`).style("top", `${top}px`);
  }

  function closeCallout() {
    pinnedCity = null;
    callout.style("display", "none").html("");
  }

  function openCallout(d, metricLabel, clientX, clientY) {
    pinnedCity = d.city;
    hideHoverBubble();

    callout
      .style("display", "block")
      .html(
        `<div class="fig09-callout-head">` +
          `<strong>${d.city}</strong>` +
          `<span>${metricLabel}</span>` +
          `<button type="button" class="fig09-callout-close" aria-label="Close details">&times;</button>` +
        `</div>` +
        `<div>Median: <strong>${d.median.toFixed(2)} L/kWh</strong> · Mean: <strong>${d.mean.toFixed(2)}</strong></div>` +
        `<div>IQR (Q1–Q3): <strong>${d.q1.toFixed(2)} – ${d.q3.toFixed(2)}</strong></div>` +
        `<div class="fig09-callout-water">Fences: <strong>${d.lowerFence.toFixed(2)} – ${d.upperFence.toFixed(2)}</strong> (Max: ${d.max.toFixed(2)})</div>`
      );

    callout.select(".fig09-callout-close").on("click", (ev) => {
      ev.stopPropagation();
      closeCallout();
    });

    const rect = frame.getBoundingClientRect();
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - 275));
    const top = Math.max(8, Math.min(clientY - rect.top - 24, rect.height - 115));
    callout.style("left", `${left}px`).style("top", `${top}px`);
  }

  if (sectionRoot._fig14DocClick) {
    document.removeEventListener("click", sectionRoot._fig14DocClick);
  }
  sectionRoot._fig14DocClick = (ev) => {
    if (!frame.contains(ev.target) && pinnedCity) {
      closeCallout();
    }
  };
  document.addEventListener("click", sectionRoot._fig14DocClick);

  function updateChart() {
    const metricObj = METRICS.find(m => m.key === activeMetric) || METRICS[0];
    metricButtons.forEach(b => b.attr("aria-pressed", b.attr("data-metric") === activeMetric));
    subtitleNote.text(metricObj.shortNote);

    closeCallout();
    hideHoverBubble();

    const metricRows = rows.filter(r => r.metric === activeMetric);
    const byCity = new Map(metricRows.map(r => [r.city, r]));

    const { cities, style } = cityControls.selection();
    const orderedData = cities
      .map(city => byCity.get(city))
      .filter(Boolean)
      .sort((a, b) => a.city.localeCompare(b.city));

    stage.html("");
    const margin = { top: 20, right: 24, bottom: 56, left: 54 };
    const totalW = Math.max(680, Math.min(920, frame.clientWidth || 780));
    const totalH = 370;
    const innerW = totalW - margin.left - margin.right;
    const innerH = totalH - margin.top - margin.bottom;

    const svg = stage.append("svg")
      .attr("class", "fig14-svg")
      .attr("viewBox", `0 0 ${totalW} ${totalH}`)
      .attr("role", "img")
      .attr("aria-label", `Boxplot of ${metricObj.label} across US cities`);

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const scaleRows = orderedData.length
      ? orderedData
      : activeFeatured.map(city => byCity.get(city)).filter(Boolean);
    const maxDomainVal = d3.max(
      scaleRows.flatMap(d => [d.upperFence, d.q3, d.max])
    ) || 2;

    const yScale = d3.scaleLinear()
      .domain([0, maxDomainVal * 1.06])
      .range([innerH, 0])
      .nice();

    const xScale = d3.scaleBand()
      .domain(orderedData.map(d => d.city))
      .range([0, innerW])
      .paddingInner(0.36)
      .paddingOuter(0.2);

    // Horizontal gridlines + Y axis
    const yTicks = yScale.ticks(5);
    g.append("g")
      .attr("class", "fig14-grid")
      .call(
        d3.axisLeft(yScale)
          .tickValues(yTicks)
          .tickSize(-innerW)
          .tickFormat("")
      );

    g.append("g")
      .attr("class", "fig14-axis fig14-y-axis")
      .call(d3.axisLeft(yScale).tickValues(yTicks).tickFormat(v => Number(v.toFixed(1))));

    g.append("text")
      .attr("class", "fig14-y-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -40)
      .attr("text-anchor", "middle")
      .text("WUE (L / kWh)");

    // X axis
    const xAxisG = g.append("g")
      .attr("class", "fig14-axis fig14-x-axis")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(xScale).tickFormat(cityLabel));

    xAxisG.selectAll("text").attr("class", "fig14-x-tick").attr("y", 26);
    xAxisG.selectAll(".tick").append("path")
      .attr("class", "wue-axis-symbol")
      .attr("aria-hidden", "true")
      .attr("transform", "translate(0,12)")
      .attr("d", city => style(city).symbol)
      .attr("fill", city => style(city).color);

    const bw = xScale.bandwidth();
    const boxW = Math.min(54, Math.max(8, bw * 0.78));

    const boxGroups = g.selectAll("g.fig14-box-group")
      .data(orderedData, d => d.city)
      .join("g")
      .attr("class", "fig14-box-group")
      .attr("data-city", d => d.city)
      .attr("transform", d => `translate(${xScale(d.city) + bw / 2},0)`);

    boxGroups.each(function (d) {
      const grp = d3.select(this);
      const col = style(d.city).color;
      const halfBox = boxW / 2;
      const capW = Math.min(halfBox * 0.75, 14);

      const yLow = yScale(d.lowerFence);
      const yHigh = yScale(d.upperFence);
      const yQ1 = yScale(d.q1);
      const yQ3 = yScale(d.q3);
      const yMed = yScale(d.median);
      const yMean = yScale(d.mean);

      // Vertical whisker stem
      grp.append("line")
        .attr("class", "fig14-whisker")
        .attr("x1", 0)
        .attr("x2", 0)
        .attr("y1", yLow)
        .attr("y2", yHigh)
        .attr("stroke", "#475569")
        .attr("stroke-width", 1.35);

      // Lower & upper whisker caps
      [yLow, yHigh].forEach(yCap => {
        grp.append("line")
          .attr("class", "fig14-cap")
          .attr("x1", -capW)
          .attr("x2", capW)
          .attr("y1", yCap)
          .attr("y2", yCap)
          .attr("stroke", "#475569")
          .attr("stroke-width", 1.35);
      });

      // IQR box (Q1 to Q3)
      const boxTop = Math.min(yQ1, yQ3);
      const boxHeight = Math.max(1.5, Math.abs(yQ1 - yQ3));

      grp.append("rect")
        .attr("class", "fig14-box")
        .attr("x", -halfBox)
        .attr("width", boxW)
        .attr("y", boxTop)
        .attr("height", boxHeight)
        .attr("fill", col)
        .attr("fill-opacity", 0.22)
        .attr("stroke", col)
        .attr("stroke-width", 1.8);

      // Median line
      grp.append("line")
        .attr("class", "fig14-median")
        .attr("x1", -halfBox)
        .attr("x2", halfBox)
        .attr("y1", yMed)
        .attr("y2", yMed)
        .attr("stroke", col)
        .attr("stroke-width", 2.6);

      // Mean diamond marker on foreground items
      if (boxW >= 14) {
        const rDiamond = Math.min(4.2, boxW * 0.14);
        grp.append("polygon")
          .attr("class", "fig14-mean")
          .attr("points", `0,${yMean - rDiamond} ${rDiamond},${yMean} 0,${yMean + rDiamond} ${-rDiamond},${yMean}`)
          .attr("fill", "#ffffff")
          .attr("stroke", col)
          .attr("stroke-width", 1.5);
      }

      // Hover shows only city name; click opens Figure 9 style callout
      grp.append("rect")
        .attr("class", "fig14-hit")
        .style("cursor", "pointer")
        .attr("x", -bw / 2)
        .attr("width", bw)
        .attr("y", 0)
        .attr("height", innerH)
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
            openCallout(d, metricObj.label, event.clientX, event.clientY);
          }
        });
    });

    // Legend (alphabetical, same layout as Figure 13)
    legendEl.html("");
    const legendItems = legendEl.selectAll("span.fig13-legend-item.is-fg")
      .data(orderedData, d => d.city)
      .join("span")
      .attr("class", "fig13-legend-item is-fg")
      .attr("data-city", d => d.city)
      .on("pointerenter", (_, d) => setHoverCity(d.city))
      .on("pointerleave", () => setHoverCity(null));

    cityControls.decorateLegend(legendItems, d => d.city);
    cityControls.showEmptyState(stage);

    function setHoverCity(hoveredName) {
      const active = Boolean(hoveredName);
      boxGroups
        .classed("is-dimmed", d => active && d.city !== hoveredName)
        .classed("is-focused", d => d.city === hoveredName);
      xAxisG.selectAll(".tick").classed("is-dimmed", city => active && city !== hoveredName);
      boxGroups.filter(d => d.city === hoveredName).raise();
      boxGroups.select(".fig14-box")
        .attr("stroke-width", d => d.city === hoveredName ? 2.6 : 1.8);
      boxGroups.select(".fig14-median")
        .attr("stroke-width", d => d.city === hoveredName ? 3.2 : 2.6);
      legendItems
        .classed("is-focused", d => d.city === hoveredName)
        .classed("is-dimmed", d => active && d.city !== hoveredName);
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
