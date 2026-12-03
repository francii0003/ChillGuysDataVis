const CSV_PATH = "data/11_prompt_water.csv";
const YEARS = [2024, 2025];
const TOP_N = 15;
const WATER_REF_ML = 100;
const WATER_REF_LABEL = "100 mL · ~half a small glass";

export const section = `<section class="chart-section" id="prompt_water" aria-labelledby="prompt_water-title">
      <div class="container">
        <h2 id="prompt_water-title">How much water do medium-length prompts require across 2024 and 2025 models?</h2>
        <p class="chart-lede">Across the 2024-2025 top-15 annual benchmarks for <strong>medium-length prompts</strong> (~1,000 input and 1,000 output tokens), median total water demand rises from <strong>23.56 mL</strong> to <strong>34.08 mL</strong> in a single year, reaching up to <strong>188.99 mL</strong> per prompt on reasoning models, roughly equivalent to a full glass of water!</p>        <figure class="figure">
          <div class="chart-frame" id="chart-prompt_water">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 11.</strong> Estimated total water consumption per medium-length prompt across the top 15 models in 2024 and 2025.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> How Hungry is AI?</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Total water (<code>total_ml</code>) combines direct onsite data-center cooling (<code>onsite_ml</code>) and indirect water used in electricity generation (<code>electricity_ml</code>) for standardized medium-length prompts (~1,000 input / 1,000 output tokens, Oct 26, 2025 snapshot, Jegham et Al.). <br>
                Shows the top 15 models per release year (2024 and 2025; 30 rows total). In the boxplot view, hover or click any point to inspect the onsite vs. electricity split.
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">+10.52 mL<strong class="takeaway-subfigure">23.56 → 34.08 mL per prompt</strong></p>
          <p class="takeaway-text">In just one year (2024 → 2025), median water demand among top-15 models jumps by <strong>45%</strong>. Furthermore, heavy reasoning runs like <strong>o3-pro</strong> (188.99 mL) consume more than a third of a 500 mL water bottle in a single response.</p>
        </div>
        <div class="chart-text">
          <p><strong>Same pattern as energy and carbon:</strong> Keeping the exact same medium-length prompt yardstick, water demand climbs sharply between 2024 and 2025 among the top 15 models per year, with the median rising from <strong>23.56 mL</strong> to <strong>34.08 mL</strong>.</p>
          <p><strong>Indirect electricity water dominates:</strong> As we already saw in <a href="comparison.html#water_us">Figure 8</a>, across these top models the vast majority of water demand comes from off-site electricity generation rather than direct server cooling, so power-hungry reasoning runs and water-intensive grids compound each other.</p>
          <p>On the most water-intensive models, a single medium-length prompt alone consumes nearly a standard drinking glass (~200 mL), led by <strong>OpenAI&rsquo;s o3-pro</strong> (<strong>188.99 mL</strong>) and <strong>DeepSeek&rsquo;s DeepSeek V3.2 Exp</strong>, well above the <strong>100 mL</strong> half-glass benchmark.</p>
          <p>Now that we have seen how models compare on a single standardized prompt, <a href="#openai_o3pro">the next chart</a> zooms in on <strong>one single model</strong> (<strong>OpenAI o3-pro</strong>) to show how water consumption changes depending on what we actually ask our favorite GenAI to do, from a quick factual question to a full study or coding session.</p>
        </div>
      </div>
    </section>`;

function hasNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function computeBoxStats(values) {
  const sorted = [...values].filter(hasNum).sort((a, b) => a - b);
  if (!sorted.length) return null;

  const q1 = d3.quantile(sorted, 0.25);
  const median = d3.quantile(sorted, 0.5);
  const q3 = d3.quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lowFence = q1 - 1.5 * iqr;
  const highFence = q3 + 1.5 * iqr;

  const inliers = sorted.filter(v => v >= lowFence && v <= highFence);
  const whiskerLow = inliers.length ? inliers[0] : sorted[0];
  const whiskerHigh = inliers.length ? inliers[inliers.length - 1] : sorted[sorted.length - 1];

  return { n: sorted.length, q1, median, q3, whiskerLow, whiskerHigh };
}

function deterministicJitter(str, idx) {
  let h = 2166136261;
  const key = `${str}-${idx}`;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (((h >>> 0) / 4294967295) - 0.5) * 2;
}

function drawWaterRefBenchmark(parentG, { innerW, y, align }) {
  parentG.append("line")
    .attr("class", "fig11-ref-line")
    .attr("x1", 0)
    .attr("x2", innerW)
    .attr("y1", y)
    .attr("y2", y);

  const badge = parentG.append("g")
    .attr("class", "fig11-ref-badge");

  const iconG = badge.append("g")
    .attr("class", "fig11-ref-icon");

  // Crisp 12x12 drinking glass icon with water fill
  iconG.append("path")
    .attr("d", "M2.5 1.5h7l-1.1 9a1.3 1.3 0 0 1-1.3 1.1H4.9a1.3 1.3 0 0 1-1.3-1.1L2.5 1.5Z");
  iconG.append("path")
    .attr("class", "fig11-ref-icon-fill")
    .attr("d", "M3.1 5.5h5.8l-.6 5a.8.8 0 0 1-.8.7H4.7a.8.8 0 0 1-.8-.7l-.8-5Z");

  const txt = badge.append("text")
    .attr("class", "fig11-ref-lbl")
    .attr("x", 16)
    .attr("y", 9.5)
    .text(WATER_REF_LABEL);

  const textW = txt.node().getComputedTextLength
    ? txt.node().getComputedTextLength()
    : WATER_REF_LABEL.length * 5.6;
  const totalW = 16 + textW;
  const xPos = align === "left" ? 6 : Math.max(6, innerW - totalW - 4);

  badge.attr("transform", `translate(${xPos}, ${y - 15})`);
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-prompt_water");
  const raw = await d3.csv(CSV_PATH, d3.autoType);

  const validRows = raw
    .filter(d => d && d.model)
    .map(d => ({
      model: String(d.model).trim(),
      year: Number(d.release_year),
      promptClass: String(d.prompt_class || "").trim(),
      onsite: hasNum(d.onsite_ml) ? Number(d.onsite_ml) : null,
      electricity: hasNum(d.electricity_ml) ? Number(d.electricity_ml) : null,
      total: hasNum(d.total_ml) ? Number(d.total_ml) : null
    }))
    .filter(d =>
      d.promptClass === "Medium" &&
      hasNum(d.total) &&
      d.total >= 0 &&
      YEARS.includes(d.year)
    );

  const top15Groups = YEARS.map(year => {
    const items = validRows
      .filter(r => r.year === year)
      .sort((a, b) => d3.descending(a.total, b.total))
      .slice(0, TOP_N);
    return { year, items };
  }).filter(g => g.items.length > 0);

  if (!top15Groups.length) {
    throw new Error("No valid 2024–2025 medium-prompt water estimates.");
  }

  const formatBarVal = v => (v >= 100 ? d3.format(".0f")(v) : d3.format(".1f")(v));
  const formatDetail = d3.format(".2f");

  let viewMode = "bars"; // "bars" | "boxplot"
  let selectedModel = null;

  frame.innerHTML = "";
  const container = d3.select(frame);

  const hud = container.append("div").attr("class", "fig11-hud");
  const controls = hud.append("div").attr("class", "fig11-controls");

  const btnBars = controls.append("button")
    .attr("type", "button")
    .attr("class", "fig11-btn")
    .text("Water bar");

  const btnBox = controls.append("button")
    .attr("type", "button")
    .attr("class", "fig11-btn")
    .text("Water boxplot");

  const stage = container.append("div").attr("class", "fig11-stage");
  const hoverBubble = container.append("div").attr("class", "chart-tooltip fig09-hover-bubble").style("opacity", 0);
  const pointCallout = container.append("div").attr("class", "fig09-point-callout").style("display", "none");

  function showHover(event, d) {
    if (!hasNum(d.total)) return;
    const rect = frame.getBoundingClientRect();
    const xPos = event.clientX - rect.left + 10;
    const yPos = event.clientY - rect.top - 28;
    hoverBubble
      .text(`${d.model} (${d.year}): ${formatDetail(d.total)} mL`)
      .style("left", `${Math.max(8, Math.min(xPos, rect.width - 240))}px`)
      .style("top", `${Math.max(8, yPos)}px`)
      .style("opacity", 1);
  }

  function hideHover() {
    hoverBubble.style("opacity", 0);
  }

  function openCallout(event, d) {
    selectedModel = d;
    const frameRect = frame.getBoundingClientRect();
    const px = event ? (event.clientX - frameRect.left) : frameRect.width / 2;
    const py = event ? (event.clientY - frameRect.top) : frameRect.height / 2;

    const lines = [
      `<div><strong>Total water:</strong> ${formatDetail(d.total)} mL</div>`
    ];
    if (hasNum(d.onsite)) {
      lines.push(`<div><strong>Onsite cooling:</strong> ${formatDetail(d.onsite)} mL</div>`);
    }
    if (hasNum(d.electricity)) {
      lines.push(`<div><strong>Electricity gen.:</strong> ${formatDetail(d.electricity)} mL</div>`);
    }
    lines.push(`<div class="fig09-callout-water"><strong>Medium prompt</strong> (${d.year} · Top 15)</div>`);

    pointCallout
      .style("display", "block")
      .html(`
        <div class="fig09-callout-head">
          <strong>${d.model}</strong> <span>(${d.year})</span>
          <button type="button" class="fig09-callout-close" aria-label="Close">×</button>
        </div>
        ${lines.join("")}
      `);

    const node = pointCallout.node();
    const cw = node.offsetWidth || 260;
    const ch = node.offsetHeight || 110;
    const left = Math.max(12, Math.min(px - cw / 2, frameRect.width - cw - 12));
    const top = (py - ch - 14 >= 8)
      ? Math.max(8, py - ch - 14)
      : Math.min(frameRect.height - ch - 12, py + 16);

    pointCallout.style("left", `${left}px`).style("top", `${top}px`);
    pointCallout.select(".fig09-callout-close").on("click", e => {
      e.stopPropagation();
      selectedModel = null;
      pointCallout.style("display", "none");
      renderChart();
    });
  }

  function renderBarsView(groups) {
    stage.html("");
    hideHover();
    pointCallout.style("display", "none");

    const rows = groups.flatMap(g => g.items);
    const width = 1040;
    const height = 500;
    const margin = { top: 28, right: 20, bottom: 154, left: 58 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = stage.append("svg")
      .attr("class", "fig11-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Bar chart of prompt water consumption across top 15 models in 2024 and 2025.");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const gridG = g.append("g");
    const yAxisG = g.append("g").attr("class", "axis axis-y");

    g.append("text")
      .attr("class", "axis-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -44)
      .attr("text-anchor", "middle")
      .text("Water consumption (total · mL / prompt)");

    const maxVal = d3.max(rows, d => d.total) || 1;
    const yScale = d3.scaleLinear()
      .domain([0, maxVal * 1.12])
      .range([innerH, 0])
      .nice();

    const yTicks = yScale.ticks(6);
    yAxisG.call(d3.axisLeft(yScale).tickValues(yTicks));

    gridG.selectAll("line.gridline").data(yTicks).join("line")
      .attr("class", "gridline")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", v => yScale(v))
      .attr("y2", v => yScale(v));

    drawWaterRefBenchmark(gridG, {
      innerW,
      y: yScale(WATER_REF_ML),
      align: "right"
    });

    gridG.append("line")
      .attr("class", "fig11-base")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", innerH)
      .attr("y2", innerH);

    const groupGap = groups.length > 1 ? 18 : 0;
    const totalBars = rows.length;
    const usableW = innerW - groupGap * (groups.length - 1);
    let cursor = 0;

    const barPositions = [];
    const groupBoxes = [];

    groups.forEach(group => {
      const groupW = usableW * (group.items.length / totalBars);
      const xBand = d3.scaleBand()
        .domain(group.items.map(d => `${d.model}-${d.year}`))
        .range([cursor + 3, cursor + groupW - 3])
        .paddingInner(0.32)
        .paddingOuter(0.14);

      group.items.forEach(item => {
        const key = `${item.model}-${item.year}`;
        barPositions.push({
          ...item,
          key,
          x: xBand(key),
          w: Math.max(2, xBand.bandwidth())
        });
      });

      groupBoxes.push({ year: group.year, x0: cursor, x1: cursor + groupW });
      cursor += groupW + groupGap;
    });

    groupBoxes.forEach((box, idx) => {
      if (idx > 0) {
        const divX = box.x0 - groupGap / 2;
        g.append("line")
          .attr("class", "fig11-yr-divider")
          .attr("x1", divX)
          .attr("x2", divX)
          .attr("y1", 0)
          .attr("y2", innerH + 140);
      }

      g.append("text")
        .attr("class", "fig11-yr-label")
        .attr("x", (box.x0 + box.x1) / 2)
        .attr("y", innerH + 134)
        .attr("text-anchor", "middle")
        .text(box.year);
    });

    g.selectAll("rect.fig11-bar")
      .data(barPositions, d => d.key)
      .join("rect")
      .attr("class", d => `fig11-bar ${d.year === 2024 ? "is-yr-2024" : "is-yr-2025"}`)
      .attr("x", d => d.x)
      .attr("y", d => yScale(d.total))
      .attr("width", d => d.w)
      .attr("height", d => Math.max(0, innerH - yScale(d.total)));

    const minBarW = d3.min(barPositions, d => d.w) || 12;
    const rotateValues = minBarW < 15;

    g.selectAll("text.fig11-bar-val")
      .data(barPositions, d => d.key)
      .join("text")
      .attr("class", d => `fig11-bar-val ${d.year === 2024 ? "is-yr-2024" : "is-yr-2025"}`)
      .attr("x", d => d.x + d.w / 2)
      .attr("y", d => yScale(d.total) - 5)
      .attr("text-anchor", rotateValues ? "start" : "middle")
      .attr("transform", d =>
        rotateValues ? `rotate(-90, ${d.x + d.w / 2}, ${yScale(d.total) - 5})` : null
      )
      .text(d => formatBarVal(d.total));

    g.selectAll("text.fig11-x-lbl")
      .data(barPositions, d => d.key)
      .join("text")
      .attr("class", "fig11-x-lbl")
      .attr("text-anchor", "end")
      .attr("transform", d => `translate(${d.x + d.w / 2 + 3}, ${innerH + 8}) rotate(-65)`)
      .text(d => d.model);
  }

  function renderPairedBoxplotView(groups) {
    stage.html("");
    const subset = groups.flatMap(g => g.items);
    const activeYears = groups.map(g => g.year);

    const width = 820;
    const height = 430;
    const margin = { top: 28, right: 48, bottom: 52, left: 68 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = stage.append("svg")
      .attr("class", "fig11-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Side-by-side water consumption boxplot comparing top 15 models in 2024 and 2025.");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleBand()
      .domain(activeYears.map(String))
      .range([0, innerW])
      .paddingInner(0.45)
      .paddingOuter(0.3);

    const maxVal = d3.max(subset, d => d.total) || 1;
    const yScale = d3.scaleLinear()
      .domain([0, maxVal * 1.1])
      .range([innerH, 0])
      .nice();

    const yTicks = yScale.ticks(6);

    g.append("g")
      .selectAll("line")
      .data(yTicks)
      .join("line")
      .attr("class", "gridline")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", v => yScale(v))
      .attr("y2", v => yScale(v));

    drawWaterRefBenchmark(g, {
      innerW,
      y: yScale(WATER_REF_ML),
      align: "left"
    });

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
      .attr("y", -48)
      .attr("text-anchor", "middle")
      .text("Water consumption (total · mL / prompt)");

    g.append("text")
      .attr("class", "axis-label")
      .attr("x", innerW / 2)
      .attr("y", innerH + 38)
      .attr("text-anchor", "middle")
      .text("Release year (2024 vs. 2025)");

    groups.forEach(grp => {
      const yr = grp.year;
      const yrKey = String(yr);
      const stats = computeBoxStats(grp.items.map(d => d.total));
      if (!stats) return;

      const cx = xScale(yrKey) + xScale.bandwidth() / 2;
      const boxW = Math.min(92, xScale.bandwidth() * 0.72);
      const yrCls = yr === 2024 ? "is-yr-2024" : "is-yr-2025";

      const boxG = g.append("g").attr("class", `fig11-box-group ${yrCls}`);

      boxG.append("line")
        .attr("class", "fig11-whisker")
        .attr("x1", cx)
        .attr("x2", cx)
        .attr("y1", yScale(stats.whiskerLow))
        .attr("y2", yScale(stats.whiskerHigh));

      [stats.whiskerLow, stats.whiskerHigh].forEach(wVal => {
        boxG.append("line")
          .attr("class", "fig11-whisker")
          .attr("x1", cx - boxW * 0.26)
          .attr("x2", cx + boxW * 0.26)
          .attr("y1", yScale(wVal))
          .attr("y2", yScale(wVal));
      });

      const yQ1 = yScale(stats.q1);
      const yQ3 = yScale(stats.q3);
      boxG.append("rect")
        .attr("class", `fig11-box ${yrCls}`)
        .attr("x", cx - boxW / 2)
        .attr("y", yQ3)
        .attr("width", boxW)
        .attr("height", Math.max(2, yQ1 - yQ3));

      boxG.append("line")
        .attr("class", "fig11-median")
        .attr("x1", cx - boxW / 2)
        .attr("x2", cx + boxW / 2)
        .attr("y1", yScale(stats.median))
        .attr("y2", yScale(stats.median));

      boxG.append("text")
        .attr("class", "fig11-median-lbl")
        .attr("x", cx + boxW / 2 + 8)
        .attr("y", yScale(stats.median) + 4)
        .text(`med: ${formatDetail(stats.median)} mL`);
    });

    const jitterSpread = Math.min(36, xScale.bandwidth() * 0.34);
    const pts = g.selectAll("circle.fig11-jitter-pt")
      .data(subset, d => `${d.model}-${d.year}`)
      .join("circle")
      .attr("class", d => {
        const cls = ["fig11-jitter-pt", d.year === 2024 ? "is-yr-2024" : "is-yr-2025"];
        if (selectedModel && selectedModel.model === d.model && selectedModel.year === d.year) {
          cls.push("is-selected");
        }
        return cls.join(" ");
      })
      .attr("cx", (d, i) => {
        const baseCx = xScale(String(d.year)) + xScale.bandwidth() / 2;
        return baseCx + deterministicJitter(d.model, i) * jitterSpread;
      })
      .attr("cy", d => yScale(d.total))
      .attr("r", 4.8)
      .style("cursor", "pointer");

    pts
      .on("pointerenter", (event, d) => { if (event.pointerType !== "touch") showHover(event, d); })
      .on("pointermove", (event, d) => { if (event.pointerType !== "touch") showHover(event, d); })
      .on("pointerleave", () => hideHover())
      .on("click", (event, d) => {
        event.stopPropagation();
        hideHover();
        openCallout(event, d);
        renderChart();
      });

    svg.on("click", () => {
      if (selectedModel) {
        selectedModel = null;
        pointCallout.style("display", "none");
        renderChart();
      }
    });
  }

  function renderChart() {
    btnBars.attr("aria-pressed", viewMode === "bars");
    btnBox.attr("aria-pressed", viewMode === "boxplot");

    if (viewMode === "boxplot") {
      renderPairedBoxplotView(top15Groups);
    } else {
      renderBarsView(top15Groups);
    }
  }

  btnBars.on("click", () => {
    viewMode = "bars";
    selectedModel = null;
    pointCallout.style("display", "none");
    renderChart();
  });

  btnBox.on("click", () => {
    viewMode = "boxplot";
    selectedModel = null;
    pointCallout.style("display", "none");
    renderChart();
  });

  renderChart();
}