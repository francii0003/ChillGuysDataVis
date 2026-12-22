const CSV_PATH = "data/10_prompt_energy_carbon_2024_2025.csv";

export const section = `<section class="chart-section" id="prompt_energy_carbon" aria-labelledby="prompt_energy_carbon-title">
      <div class="container">
        <h2 id="prompt_energy_carbon-title">How much energy and carbon do medium-length prompts use across 2024 and 2025 models?</h2>
        <p class="chart-lede">Across the 2024.2025 top-15 annual benchmarks for <strong>medium-length prompts</strong>, median carbon rises from <strong>1.31 gCO<sub>2</sub>e</strong> to <strong>2.84 gCO<sub>2</sub>e</strong> and median energy jumps from <strong>4.13 Wh</strong> to <strong>10.12 Wh</strong> in a single year.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-prompt_energy_carbon">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 8.</strong> Medium-length prompt energy consumption and carbon emissions across 2024 and 2025 models.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> Stanford AI Index 2026</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                <strong>What is a &ldquo;medium-length prompt&rdquo;?</strong> In the Stanford AI Index 2026 (Jegham et al., 2025), a medium-length prompt is defined as approximately <strong>1,000 input tokens and 1,000 output tokens</strong> (~2,000 tokens total), roughly <strong>750 words in and 750 words out</strong> (about 1.5–2 pages of plain text each way). <br>
                The dataset covers the 2024 and 2025 top-15 annual entries (30 rows total). In the boxplot views, hover over individual points to inspect each model and year.
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">+1.53 g<strong class="takeaway-subfigure">1.31 → 2.84 gCO<sub>2</sub>e </strong></p>
          <p class="takeaway-text">in just one year (2024 → 2025)! Even looking at a small set of benchmarked models, the shift in just one year is immediately visible: median carbon roughly doubles (and median energy rises from <strong>4.13 Wh</strong> to <strong>10.12 Wh</strong>).</p>
        </div>
        <div class="chart-text">
          <p><strong>What &ldquo;medium-length prompt&rdquo; means:</strong> In the Stanford AI Index 2026 (Jegham et al., 2025), a &ldquo;medium-length prompt&rdquo; is standardized as <strong>~1,000 input tokens and ~1,000 output tokens</strong>, roughly <strong>750 words of input and 750 words of output</strong> (about 1.5–2 pages of text each). That is far heavier than a quick one-line chat question, though smaller than a long multi-document workflow.</p>          
          <p><strong>Visible jump in a single year:</strong> Even across a limited set of models per year, moving from 2024 to 2025 shifts the carbon median from <strong>1.31 gCO<sub>2</sub>e</strong> to <strong>2.84 gCO<sub>2</sub>e</strong> (and the energy median from <strong>4.13 Wh</strong> to <strong>10.12 Wh</strong>), while reaching peaks of <strong>13.95 gCO<sub>2</sub>e</strong> and <strong>23.24 Wh</strong> on DeepSeek V3.2 Exp.</p>
          <p><strong>What those numbers look like in practice:</strong> Putting a single medium-length prompt on the dashed <strong>10 Wh</strong> and <strong>10 gCO<sub>2</sub>e</strong> reference lines makes the scale immediate, several 2025 models sit above <strong>1 hour of a 10 W LED bulb</strong> or roughly <strong>one full smartphone charge</strong>, with <strong>DeepSeek V3.2 Exp</strong> reaching <strong>23.24 Wh</strong> (more than two hours of that LED bulb) and <strong>13.95 gCO<sub>2</sub>e</strong> on just one prompt.</p>
          <p>Energy and carbon are only two sides of the same medium-length prompt: keeping the exact same models and benchmark setup, <a href="#prompt_water">the next chart</a> tracks how much <strong>water</strong> each prompt requires, shifting our focus from electricity and emissions to data-center water demand.</p>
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

function drawRefBenchmark(parentG, { innerW, y, co2, align }) {
  parentG.append("line")
    .attr("class", "fig10-ref-line")
    .attr("x1", 0)
    .attr("x2", innerW)
    .attr("y1", y)
    .attr("y2", y);

  const label = co2
    ? "10 gCO₂e · ~1 smartphone charge"
    : "10 Wh · 10 W LED for 1h";

  const badge = parentG.append("g")
    .attr("class", "fig10-ref-badge");

  const iconG = badge.append("g")
    .attr("class", "fig10-ref-icon");

  if (co2) {
    // Crisp 12x12 smartphone icon
    iconG.append("rect")
      .attr("x", 2.5)
      .attr("y", 0.5)
      .attr("width", 7)
      .attr("height", 11)
      .attr("rx", 1.5);
    iconG.append("line")
      .attr("x1", 5)
      .attr("x2", 7)
      .attr("y1", 2.2)
      .attr("y2", 2.2);
    iconG.append("circle")
      .attr("cx", 6)
      .attr("cy", 9.4)
      .attr("r", 0.65)
      .attr("class", "fig10-ref-icon-dot");
  } else {
    // Crisp 12x12 lightbulb icon
    iconG.append("path")
      .attr("d", "M6 1a3.7 3.7 0 0 0-2.3 6.6c.4.4.7.9.8 1.5h3c.1-.6.4-1.1.8-1.5A3.7 3.7 0 0 0 6 1Z");
    iconG.append("line")
      .attr("x1", 4.6)
      .attr("x2", 7.4)
      .attr("y1", 10.4)
      .attr("y2", 10.4);
    iconG.append("line")
      .attr("x1", 5.1)
      .attr("x2", 6.9)
      .attr("y1", 11.6)
      .attr("y2", 11.6);
  }

  const txt = badge.append("text")
    .attr("class", "fig10-ref-lbl")
    .attr("x", 16)
    .attr("y", 9.5)
    .text(label);

  const textW = txt.node().getComputedTextLength ? txt.node().getComputedTextLength() : label.length * 5.6;
  const totalW = 16 + textW;
  const xPos = align === "left" ? 6 : Math.max(6, innerW - totalW - 4);

  badge.attr("transform", `translate(${xPos}, ${y - 15})`);
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-prompt_energy_carbon");
  const raw = await d3.csv(CSV_PATH, d3.autoType);

  const cleanRows = raw
    .filter(d => d && d.model)
    .map(d => ({
      model: String(d.model).trim(),
      year: Number(d.year),
      order145: hasNum(d.order_145) ? Number(d.order_145) : null,
      order146: hasNum(d.order_146) ? Number(d.order_146) : null,
      wh: hasNum(d.wh_avg) ? Number(d.wh_avg) : null,
      gco2e: hasNum(d.gco2e_avg) ? Number(d.gco2e_avg) : null
    }))
    .filter(d => d.year === 2024 || d.year === 2025);

  // Order requested: Energy bar -> Energy boxplot -> Carbon bar -> Carbon boxplot
  let viewMode = "bars_wh";
  let selectedModel = null;

  frame.innerHTML = "";
  const container = d3.select(frame);

  const hud = container.append("div").attr("class", "fig10-hud");
  const controls = hud.append("div").attr("class", "fig10-controls");

  const btnBarsWh = controls.append("button").attr("type", "button").attr("class", "fig10-btn").text("Energy bar");
  const btnBoxWh = controls.append("button").attr("type", "button").attr("class", "fig10-btn").text("Energy boxplot");
  const btnBarsCo2 = controls.append("button").attr("type", "button").attr("class", "fig10-btn").text("Carbon bar");
  const btnBoxCo2 = controls.append("button").attr("type", "button").attr("class", "fig10-btn").text("Carbon boxplot");

  const stage = container.append("div").attr("class", "fig10-stage");
  const hoverBubble = container.append("div").attr("class", "chart-tooltip fig09-hover-bubble").style("opacity", 0);
  const pointCallout = container.append("div").attr("class", "fig09-point-callout").style("display", "none");

  const isCo2Mode = () => viewMode === "bars_co2" || viewMode === "box_co2";
  const isBoxMode = () => viewMode === "box_wh" || viewMode === "box_co2";
  const getVal = d => (isCo2Mode() ? d.gco2e : d.wh);
  const unitLabel = () => (isCo2Mode() ? "gCO₂e" : "Wh");

  function showHover(event, d) {
    const val = getVal(d);
    if (!hasNum(val)) return;
    const rect = frame.getBoundingClientRect();
    const xPos = event.clientX - rect.left + 10;
    const yPos = event.clientY - rect.top - 28;
    hoverBubble
      .text(`${d.model} (${d.year}): ${val.toFixed(2)} ${unitLabel()}`)
      .style("left", `${Math.max(8, Math.min(xPos, rect.width - 220))}px`)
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

    const lines = [];
    if (hasNum(d.wh)) lines.push(`<div><strong>Energy:</strong> ${d.wh.toFixed(2)} Wh</div>`);
    if (hasNum(d.gco2e)) lines.push(`<div><strong>Carbon:</strong> ${d.gco2e.toFixed(2)} gCO₂e</div>`);
    lines.push(`<div class="fig09-callout-water"><strong>Scope:</strong> Medium-length prompt average (${d.year}).</div>`);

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
    const cw = node.offsetWidth || 250;
    const ch = node.offsetHeight || 95;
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

  function renderBarsView() {
    stage.html("");
    hideHover();
    pointCallout.style("display", "none");
    const co2 = isCo2Mode();

    const rows = cleanRows
      .filter(d => hasNum(getVal(d)))
      .sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        const oa = co2 ? (a.order146 ?? 999) : (a.order145 ?? 999);
        const ob = co2 ? (b.order146 ?? 999) : (b.order145 ?? 999);
        return oa - ob;
      });

    const width = 1040;
    const height = 500;
    const margin = { top: 28, right: 20, bottom: 138, left: 56 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = stage.append("svg")
      .attr("class", "fig10-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Bar chart of prompt energy and carbon across 2024 and 2025.");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const gridG = g.append("g");
    const yAxisG = g.append("g").attr("class", "axis axis-y");

    g.append("text")
      .attr("class", "axis-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerH / 2)
      .attr("y", -42)
      .attr("text-anchor", "middle")
      .text(co2 ? "Carbon emissions (avg. · gCO₂e)" : "Energy consumption (avg. · Wh)");

    const yMax = co2 ? 16 : 26;
    const yTicks = co2 ? [0, 3, 6, 9, 12, 15] : [0, 5, 10, 15, 20, 25];

    const xScale = d3.scaleBand()
      .domain(rows.map(d => d.model))
      .range([0, innerW])
      .paddingInner(0.32)
      .paddingOuter(0.15);

    const yScale = d3.scaleLinear()
      .domain([0, yMax])
      .range([innerH, 0])
      .nice();

    yAxisG.call(d3.axisLeft(yScale).tickValues(yTicks));

    gridG.selectAll("line.gridline").data(yTicks).join("line")
      .attr("class", "gridline")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", v => yScale(v))
      .attr("y2", v => yScale(v));

    drawRefBenchmark(gridG, {
      innerW,
      y: yScale(10),
      co2,
      align: "right"
    });

    gridG.append("line")
      .attr("class", "fig10-base")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", innerH)
      .attr("y2", innerH);

    [2024, 2025].forEach(yr => {
      const yrRows = rows.filter(r => r.year === yr);
      if (!yrRows.length) return;
      const startX = xScale(yrRows[0].model) - xScale.step() * 0.16;
      const last = yrRows[yrRows.length - 1];
      const endX = xScale(last.model) + xScale.bandwidth() + xScale.step() * 0.16;
      const midX = (startX + endX) / 2;

      if (yr === 2024) {
        g.append("line")
          .attr("class", "fig10-yr-divider")
          .attr("x1", endX)
          .attr("x2", endX)
          .attr("y1", 0)
          .attr("y2", innerH + 124);
      }

      g.append("text")
        .attr("class", "fig10-yr-label")
        .attr("x", midX)
        .attr("y", innerH + 118)
        .attr("text-anchor", "middle")
        .text(yr);
    });

    // Non-interactive bars (2024 vs 2025 year colors)
    g.selectAll("rect.fig10-bar").data(rows, d => d.model).join("rect")
      .attr("class", d => `fig10-bar ${d.year === 2024 ? "is-yr-2024" : "is-yr-2025"}`)
      .attr("x", d => xScale(d.model))
      .attr("y", d => yScale(getVal(d)))
      .attr("width", xScale.bandwidth())
      .attr("height", d => Math.max(0, innerH - yScale(getVal(d))));

    g.selectAll("text.fig10-bar-val").data(rows, d => d.model).join("text")
      .attr("class", d => `fig10-bar-val ${d.year === 2024 ? "is-yr-2024" : "is-yr-2025"}`)
      .attr("x", d => xScale(d.model) + xScale.bandwidth() / 2)
      .attr("y", d => yScale(getVal(d)) - 5)
      .attr("text-anchor", "middle")
      .text(d => getVal(d).toFixed(2));

    g.selectAll("text.fig10-x-lbl").data(rows, d => d.model).join("text")
      .attr("class", "fig10-x-lbl")
      .attr("text-anchor", "end")
      .attr("transform", d => `translate(${xScale(d.model) + xScale.bandwidth() / 2 + 3}, ${innerH + 8}) rotate(-65)`)
      .text(d => d.model);
  }

  function renderPairedBoxplotView() {
    stage.html("");
    const co2 = isCo2Mode();
    const years = [2024, 2025];
    const subset = cleanRows.filter(d => years.includes(d.year) && hasNum(getVal(d)));

    const width = 820;
    const height = 430;
    const margin = { top: 28, right: 48, bottom: 52, left: 68 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = stage.append("svg")
      .attr("class", "fig10-svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Side-by-side boxplot with jittered points comparing 2024 and 2025.");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleBand()
      .domain(years.map(String))
      .range([0, innerW])
      .paddingInner(0.45)
      .paddingOuter(0.3);

    const yMax = co2 ? 16 : 26;
    const yTicks = co2 ? [0, 3, 6, 9, 12, 15] : [0, 5, 10, 15, 20, 25];

    const yScale = d3.scaleLinear()
      .domain([0, yMax])
      .range([innerH, 0])
      .nice();

    g.append("g")
      .selectAll("line")
      .data(yTicks)
      .join("line")
      .attr("class", "gridline")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", v => yScale(v))
      .attr("y2", v => yScale(v));

    drawRefBenchmark(g, {
      innerW,
      y: yScale(10),
      co2,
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
      .text(co2 ? "Carbon emissions (avg. · gCO₂e)" : "Energy consumption (avg. · Wh)");

    g.append("text")
      .attr("class", "axis-label")
      .attr("x", innerW / 2)
      .attr("y", innerH + 38)
      .attr("text-anchor", "middle")
      .text("Release year (2024 vs. 2025)");

    years.forEach(yr => {
      const yrKey = String(yr);
      const yrItems = subset.filter(d => d.year === yr);
      const stats = computeBoxStats(yrItems.map(d => getVal(d)));
      if (!stats) return;

      const cx = xScale(yrKey) + xScale.bandwidth() / 2;
      const boxW = Math.min(92, xScale.bandwidth() * 0.72);
      const yrCls = yr === 2024 ? "is-yr-2024" : "is-yr-2025";

      const boxG = g.append("g").attr("class", `fig10-box-group ${yrCls}`);

      boxG.append("line")
        .attr("class", "fig10-whisker")
        .attr("x1", cx)
        .attr("x2", cx)
        .attr("y1", yScale(stats.whiskerLow))
        .attr("y2", yScale(stats.whiskerHigh));

      [stats.whiskerLow, stats.whiskerHigh].forEach(wVal => {
        boxG.append("line")
          .attr("class", "fig10-whisker")
          .attr("x1", cx - boxW * 0.26)
          .attr("x2", cx + boxW * 0.26)
          .attr("y1", yScale(wVal))
          .attr("y2", yScale(wVal));
      });

      const yQ1 = yScale(stats.q1);
      const yQ3 = yScale(stats.q3);
      boxG.append("rect")
        .attr("class", `fig10-box ${yrCls}`)
        .attr("x", cx - boxW / 2)
        .attr("y", yQ3)
        .attr("width", boxW)
        .attr("height", Math.max(2, yQ1 - yQ3));

      boxG.append("line")
        .attr("class", "fig10-median")
        .attr("x1", cx - boxW / 2)
        .attr("x2", cx + boxW / 2)
        .attr("y1", yScale(stats.median))
        .attr("y2", yScale(stats.median));

      boxG.append("text")
        .attr("class", "fig10-median-lbl")
        .attr("x", cx + boxW / 2 + 8)
        .attr("y", yScale(stats.median) + 4)
        .text(`med: ${stats.median.toFixed(2)}`);
    });

    const jitterSpread = Math.min(36, xScale.bandwidth() * 0.34);
    const pts = g.selectAll("circle.fig10-jitter-pt")
      .data(subset, d => `${d.model}-${d.year}`)
      .join("circle")
      .attr("class", d => {
        const cls = ["fig10-jitter-pt", d.year === 2024 ? "is-yr-2024" : "is-yr-2025"];
        if (selectedModel && selectedModel.model === d.model && selectedModel.year === d.year) {
          cls.push("is-selected");
        }
        return cls.join(" ");
      })
      .attr("cx", (d, i) => {
        const baseCx = xScale(String(d.year)) + xScale.bandwidth() / 2;
        return baseCx + deterministicJitter(d.model, i) * jitterSpread;
      })
      .attr("cy", d => yScale(getVal(d)))
      .attr("r", 4.8)
      .style("cursor", "pointer");

    // Hover name + value kept on boxplot points only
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
    frame.classList.toggle("is-carbon", isCo2Mode());
    btnBarsWh.attr("aria-pressed", viewMode === "bars_wh");
    btnBoxWh.attr("aria-pressed", viewMode === "box_wh");
    btnBarsCo2.attr("aria-pressed", viewMode === "bars_co2");
    btnBoxCo2.attr("aria-pressed", viewMode === "box_co2");

    if (isBoxMode()) {
      renderPairedBoxplotView();
    } else {
      renderBarsView();
    }
  }

  btnBarsWh.on("click", () => { viewMode = "bars_wh"; selectedModel = null; pointCallout.style("display", "none"); renderChart(); });
  btnBoxWh.on("click", () => { viewMode = "box_wh"; selectedModel = null; pointCallout.style("display", "none"); renderChart(); });
  btnBarsCo2.on("click", () => { viewMode = "bars_co2"; selectedModel = null; pointCallout.style("display", "none"); renderChart(); });
  btnBoxCo2.on("click", () => { viewMode = "box_co2"; selectedModel = null; pointCallout.style("display", "none"); renderChart(); });

  renderChart();
}