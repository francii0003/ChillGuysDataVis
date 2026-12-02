export const section = `<section class="chart-section" id="cluster-power-scaling" aria-labelledby="cluster-power-title">
      <div class="container">
        <h2 id="cluster-power-title">Why do emissions keep rising even as chips improve generation by generation?</h2>
        <p class="chart-lede">Across the 40 training runs with complete chip, cluster, and power records (2011–2026), newer chip generations and larger clusters combine to push total training power past <strong>100 MW</strong>.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-cluster-power">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 10.</strong> Total training power draw (MW, log scale), cluster size (bubble area = chip count), and hardware generation (color) across 40 models.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> Epoch AI &amp; Stanford AI Index, 2026</span>
                <span aria-hidden="true">·</span>
                <a href="data/10_hardware_cluster_power_complete.csv" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Plots all 40 models (2011–2026) from <code>10_hardware_cluster_power_complete.csv</code> with complete records for hardware model, per-chip wattage, chip count, and total training power draw. Bubble area scales proportionally to chip count (<code>hardware_quantity</code>). While Stanford AI Index 2026 (Sec. 1.4, Fig. 1.4.1) reports ~10× decade gains in per-watt efficiency (FLOP/s per watt) for leading accelerators, multiplying tens of thousands of high-wattage chips overrides unit efficiency gains.
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">232.7 MW <strong class="takeaway-subfigure">GPT-6 Astra (100,000 GB200 · 1,200 W/chip) · Grok 3: 109.9 MW (80,000 H100)</strong></p>
          <p class="takeaway-text">Even as chips deliver more computation per watt each generation, scaling clusters to tens of thousands of high-power accelerators pushes total training demand above 100 MW.</p>
        </div>
        <div class="chart-text">
          <p><strong>Reading the bubbles:</strong> Each bubble is a training run positioned by publication date and <strong>total training power draw (MW)</strong> on a logarithmic scale. <strong>Bubble size</strong> encodes the number of chips in the cluster, while <strong>color</strong> identifies the accelerator generation and its per-chip power draw.</p>
          <p><strong>From single GPUs to megawatt clusters:</strong> Early models (2011–2017) ran on 1–60 GTX or Tesla K-series GPUs (204–300 W/chip), drawing well under 0.1 MW. By the V100 and TPU v3/v4 eras, clusters scaled to thousands of chips—pushing GPT-3 (10,000 V100s at 250 W) to <strong>5.1 MW</strong> and Gemini 1.0 Ultra (57,000 TPU v4s at 340 W) to <strong>38.4 MW</strong>.</p>
          <p><strong>Why efficiency cannot keep up:</strong> Although modern accelerators like H100 (700 W/chip) and GB200 (1,200 W/chip) achieve roughly 10× higher FLOP/s per watt than decade-old hardware (AI Index 2026), training runs now pack <strong>80,000 H100s</strong> (Grok 3, <strong>109.9 MW</strong>) and <strong>100,000 GB200s</strong> (GPT-6 Astra, <strong>232.7 MW</strong>) into a single run—so cluster scale overwhelms per-chip efficiency.</p>
        </div>
      </div>
    </section>`;

const CHIP_GENERATIONS = [
  { id: "early", label: "GTX / Tesla K", wattLabel: "204–300 W/chip", color: "#64748b" },
  { id: "v100", label: "P100 / V100", wattLabel: "250–300 W/chip", color: "#0d9488" },
  { id: "tpu", label: "Google TPU v3/v4", wattLabel: "340–450 W/chip", color: "#d97706" },
  { id: "a100", label: "NVIDIA A100", wattLabel: "400 W/chip", color: "#2563eb" },
  { id: "h100", label: "NVIDIA H100", wattLabel: "700 W/chip", color: "#7c3aed" },
  { id: "gb200", label: "NVIDIA GB200", wattLabel: "1,200 W/chip", color: "#dc2626" }
];

function classifyChip(hw) {
  const s = String(hw || "").toLowerCase();
  if (s.includes("gb200") || s.includes("b200")) return "gb200";
  if (s.includes("h100")) return "h100";
  if (s.includes("a100")) return "a100";
  if (s.includes("tpu")) return "tpu";
  if (s.includes("v100") || s.includes("p100")) return "v100";
  return "early";
}

const LABEL_CONFIG = {
  "GPT-3 175B (davinci)": { short: "GPT-3 (10k V100)", dx: -10, dy: -8, anchor: "end" },
  "GPT-4 (Mar 2023)": { short: "GPT-4 (25k A100)", dx: -11, dy: -8, anchor: "end" },
  "Gemini 1.0 Ultra": { short: "Gemini 1.0 Ultra (57k TPU v4)", dx: -13, dy: -8, anchor: "end" },
  "Llama 3.1-405B": { short: "Llama 3.1-405B (16.4k H100)", dx: -10, dy: 14, anchor: "end" },
  "Grok 3": { short: "Grok 3 (80k H100)", dx: -15, dy: -8, anchor: "end" },
  "Llama 4 Behemoth (preview)": { short: "Llama 4 Behemoth (32k H100)", dx: 12, dy: 13, anchor: "start" },
  "GPT-6 Astra": { short: "GPT-6 Astra (100k GB200)", dx: -17, dy: -10, anchor: "end" }
};

function hasValue(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === "number") return Number.isFinite(v);
  const s = String(v).trim();
  return s !== "" && s.toLowerCase() !== "unknown" && s.toLowerCase() !== "nan";
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-cluster-power");
  const raw = await d3.csv("data/10_hardware_cluster_power_complete.csv", d3.autoType);

  const genMap = new Map(CHIP_GENERATIONS.map(g => [g.id, g]));

  const models = raw
    .filter(d =>
      d.publication_date &&
      Number.isFinite(d.power_per_gpu_w) && d.power_per_gpu_w > 0 &&
      Number.isFinite(d.hardware_quantity) && d.hardware_quantity > 0 &&
      Number.isFinite(d.training_power_mw) && d.training_power_mw > 0
    )
    .map(d => {
      const genId = classifyChip(d.training_hardware);
      return {
        ...d,
        date: new Date(d.publication_date),
        genId,
        genInfo: genMap.get(genId)
      };
    })
    .sort((a, b) => b.hardware_quantity - a.hardware_quantity); // smaller bubbles drawn on top

  let activeGen = null;
  let selectedModel = null;

  frame.innerHTML = "";
  const container = d3.select(frame);

  // Interactive legend showing chip generation + per-chip wattage
  const legendWrap = container.append("div").attr("class", "fig10-legend-bar");
  const legendItems = legendWrap.selectAll("button.fig10-gen-pill")
    .data(CHIP_GENERATIONS)
    .enter()
    .append("button")
    .attr("type", "button")
    .attr("class", "fig10-gen-pill")
    .attr("aria-pressed", "false")
    .html(d => `
      <span class="fig10-swatch" style="background:${d.color}"></span>
      <span class="fig10-gen-name">${d.label}</span>
      <span class="fig10-gen-watt">${d.wattLabel}</span>
    `);

  legendWrap.append("span")
    .attr("class", "fig10-size-hint")
    .text("Bubble size = cluster chip count");

  const width = 820;
  const height = 460;
  const margin = { top: 22, right: 28, bottom: 42, left: 72 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("class", "fig10-svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Bubble chart of total training power draw (MW) by publication date, sized by cluster chip count and colored by chip generation.");

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const xAxisG = g.append("g").attr("class", "axis axis-x").attr("transform", `translate(0,${innerH})`);
  const yAxisG = g.append("g").attr("class", "axis axis-y");

  g.append("text")
    .attr("class", "axis-label")
    .attr("transform", "rotate(-90)")
    .attr("x", -innerH / 2)
    .attr("y", -54)
    .attr("text-anchor", "middle")
    .text("Total training power draw (MW, log scale)");

  g.append("text")
    .attr("class", "axis-label")
    .attr("x", innerW / 2)
    .attr("y", innerH + 34)
    .attr("text-anchor", "middle")
    .text("Publication date (2011–2026)");

  const xScale = d3.scaleUtc()
    .domain([new Date("2011-01-01"), new Date("2027-01-01")])
    .range([0, innerW]);

  const yScale = d3.scaleLog()
    .domain([0.0001, 500])
    .range([innerH, 0]);

  const rScale = d3.scaleSqrt()
    .domain([1, 100000])
    .range([3.5, 22]);

  xAxisG.call(d3.axisBottom(xScale).ticks(d3.timeYear.every(2)).tickFormat(d3.utcFormat("%Y")));
  yAxisG.call(
    d3.axisLeft(yScale)
      .tickValues([0.001, 0.01, 0.1, 1, 10, 100])
      .tickFormat(v => v < 1 ? `${v * 1000} kW` : `${v} MW`)
  );

  // 100 MW threshold line
  g.append("line")
    .attr("class", "fig10-ref-line")
    .attr("x1", 0)
    .attr("x2", innerW)
    .attr("y1", yScale(100))
    .attr("y2", yScale(100));

  g.append("text")
    .attr("class", "fig10-ref-text")
    .attr("x", 6)
    .attr("y", yScale(100) - 4)
    .text("100 MW threshold");

  const dotsG = g.append("g").attr("class", "fig10-dots");
  const labelsG = g.append("g").attr("class", "fig10-labels");

  const hoverBubble = container.append("div").attr("class", "chart-tooltip fig10-hover-bubble").style("opacity", 0);
  const pointCallout = container.append("div").attr("class", "fig10-point-callout").style("display", "none");

  function showHover(event, d) {
    const rect = frame.getBoundingClientRect();
    const xPos = event.clientX - rect.left + 10;
    const yPos = event.clientY - rect.top - 28;
    hoverBubble
      .text(`${d.model} · ${d3.format(",")(d.hardware_quantity)} chips`)
      .style("left", `${Math.max(8, Math.min(xPos, rect.width - 230))}px`)
      .style("top", `${Math.max(8, yPos)}px`)
      .style("opacity", 1);
  }

  function hideHover() {
    hoverBubble.style("opacity", 0);
  }

  function positionCallout(d) {
    if (!d) {
      pointCallout.style("display", "none");
      return;
    }

    const cxSvg = margin.left + xScale(d.date);
    const cySvg = margin.top + yScale(d.training_power_mw);

    const frameRect = frame.getBoundingClientRect();
    const svgRect = svg.node().getBoundingClientRect();
    const scaleX = svgRect.width / width;
    const scaleY = svgRect.height / height;

    const px = (svgRect.left - frameRect.left) + cxSvg * scaleX;
    const py = (svgRect.top - frameRect.top) + cySvg * scaleY;

    const pStr = d.training_power_mw >= 1
      ? `${d3.format(",.2f")(d.training_power_mw)} MW`
      : `${d3.format(",.1f")(d.training_power_mw * 1000)} kW`;

    pointCallout
      .style("display", "block")
      .html(`
        <div class="fig10-callout-head">
          <strong>${d.model}</strong>${hasValue(d.year) ? ` <span>(${d.year})</span>` : ""}
          <button type="button" class="fig10-callout-close" aria-label="Close">×</button>
        </div>
        <div><strong>Chip:</strong> ${d.training_hardware} (${d3.format(",")(d.power_per_gpu_w)} W/chip)</div>
        <div><strong>Cluster size:</strong> ${d3.format(",")(d.hardware_quantity)} chips</div>
        <div><strong>Total power:</strong> ${pStr}</div>
      `);

    const node = pointCallout.node();
    const cw = node.offsetWidth || 265;
    const ch = node.offsetHeight || 95;
    const left = Math.max(12, Math.min(px - cw / 2, frameRect.width - cw - 12));
    const top = (py - ch - rScale(d.hardware_quantity) - 10) >= 8
      ? Math.max(8, py - ch - rScale(d.hardware_quantity) - 10)
      : Math.min(frameRect.height - ch - 12, py + rScale(d.hardware_quantity) + 12);

    pointCallout.style("left", `${left}px`).style("top", `${top}px`);
    pointCallout.select(".fig10-callout-close").on("click", e => {
      e.stopPropagation();
      selectedModel = null;
      updateVisuals();
    });
  }

  const bubbles = dotsG.selectAll("circle.fig10-bubble")
    .data(models, d => `${d.model}-${d.publication_date}`)
    .enter()
    .append("circle")
    .attr("class", "fig10-bubble")
    .attr("cx", d => xScale(d.date))
    .attr("cy", d => yScale(d.training_power_mw))
    .attr("r", d => rScale(d.hardware_quantity))
    .attr("fill", d => d.genInfo.color)
    .on("pointerenter", (e, d) => { if (e.pointerType !== "touch") showHover(e, d); })
    .on("pointermove", (e, d) => { if (e.pointerType !== "touch") showHover(e, d); })
    .on("pointerleave", hideHover)
    .on("click", (e, d) => {
      e.stopPropagation();
      hideHover();
      selectedModel = (selectedModel && selectedModel.model === d.model) ? null : d;
      updateVisuals();
    });

  const labeled = models.filter(d => LABEL_CONFIG[d.model]);
  const modelLabels = labelsG.selectAll("text.fig10-model-label")
    .data(labeled, d => `${d.model}-${d.publication_date}`)
    .enter()
    .append("text")
    .attr("class", "fig10-model-label")
    .attr("x", d => xScale(d.date) + LABEL_CONFIG[d.model].dx)
    .attr("y", d => yScale(d.training_power_mw) + LABEL_CONFIG[d.model].dy)
    .attr("text-anchor", d => LABEL_CONFIG[d.model].anchor)
    .text(d => LABEL_CONFIG[d.model].short);

  function updateVisuals() {
    legendItems.attr("aria-pressed", d => activeGen === d.id);

    bubbles
      .classed("is-dimmed", d => activeGen !== null && d.genId !== activeGen)
      .classed("is-selected", d => selectedModel && selectedModel.model === d.model);

    modelLabels
      .classed("is-dimmed", d => activeGen !== null && d.genId !== activeGen);

    positionCallout(selectedModel);
  }

  legendItems.on("click", (_, d) => {
    activeGen = (activeGen === d.id) ? null : d.id;
    updateVisuals();
  });

  svg.on("click", () => {
    if (selectedModel) {
      selectedModel = null;
      updateVisuals();
    }
  });

  updateVisuals();
}