export const section = `<section class="chart-section" id="scatter-training" aria-labelledby="scatter-training-title">
      <div class="container">
        <h2 id="scatter-training-title">How much do frontier training runs scale across compute and emissions?</h2>
        <p class="chart-lede">Frontier AI training runs from 2012 to 2026 show a steep rise in training compute (FLOP) and estimated training emissions (CO<sub>2</sub>e), reaching <strong>72,816 CO<sub>2</sub>e</strong> with Grok 4.</p>
        <figure class="figure">
          <div class="chart-frame" id="chart-scatter-training">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 9.</strong> Frontier AI training compute (2012-2026) and estimated training CO<sub>2</sub>e across notable models.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> Epoch AI &amp; Stanford AI Index, 2026</span>
                <span aria-hidden="true">·</span>
                <a href="data/09_scatter_training_compute_emissions_2012_2026.csv" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Blue point on GPT-3 links to water footprint data (Li et al., <em>Making AI Less Thirsty</em>, Table 1): GPT-3 training (~1,287 MWh) corresponds to an estimated 5.44 million liters of water on U.S. average (0.71M L on-site cooling evaporation + 4.73M L off-site electricity generation). <br>
                Compute values from <code>frontier_ai_models.csv</code> (80 models in 2012-2026 with reported FLOP out of 138 total models); estimated CO<sub>2</sub>e values from Stanford AI Index 2026 (Fig. 1.4.3) for 10 matched models (Green points). <br>Reference lines in Est. CO₂e show 1× and 1,000× benchmarks: 1 person/yr = 5.51 t, 1 American/yr = 18.08 t, 1 avg. car lifetime = 63 t (1,000× = 5,510 t, 18,080 t, and 63,000 t).
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">72,816 t <strong class="takeaway-subfigure">Grok 4 (2025)</strong></p>
          <p class="takeaway-text">Estimated training emissions for a single model: <a href="https://arxiv.org/pdf/1906.02243">more than <strong>1,000 cars</strong> and more than <strong>10,000 people</strong> living on our planet for a year</a> (Strubell et al.).</p>
        </div>
        <div class="chart-text">
          <p><strong>Training compute (FLOP)</strong> measures the total number of floating-point arithmetic operations executed to train a model from scratch. Across the dataset, training compute climbs steeply over just a few years, from 10<sup>17</sup>-10<sup>18</sup> FLOP in the early days to 5 × 10<sup>26</sup> FLOP for Grok 4, driving surging electricity demand and hardware scale.</p>
          <p>The same upward curve appears in estimated <strong>training emissions (tCO<sub>2</sub>e)</strong>: in just a few years, estimated emissions jump from <strong>RoBERTa Large</strong> (2019, <strong>5.50 tCO<sub>2</sub>e</strong>, roughly one person's annual emissions) to <strong>Grok 4</strong> (2025, <strong>72,816 tCO<sub>2</sub>e</strong>), exceeding <strong>1,000 car lifetimes</strong> and <strong>10,000 people</strong> on Earth for a year.</p>
          <p><strong>The water side on GPT-3:</strong> For the models where water data is available, <strong>GPT-3</strong> alone accounts for an estimated <strong>5.44 million liters</strong> of water, roughly <strong>2.2 Olympic-sized swimming pools</strong> (at 2.5 million liters each), with most of it (4.73M L) tied to off-site electricity generation rather than on-site cooling (0.71M L).</p>
          <p><strong>Our Critique:</strong> Because both axes use a logarithmic scale, an apparently steady climb actually hides an <strong>exponential</strong> acceleration: from GPT-3 (588 tCO<sub>2</sub>e) to Grok 4 (72,816 tCO<sub>2</sub>e) alone, estimated emissions multiply by roughly <strong>124×</strong> and compute by nearly <strong>1,600×</strong>. If this trajectory continues unchecked, the environmental burden of frontier training runs will become increasingly alarming and harder to reconcile with grid limits, carbon goals, and water sustainability.</p>
          <p>Moving from massive training runs to everyday inference brings us straight to <a href="#prompt_energy_carbon">the next question</a>: how much energy and carbon does a single prompt actually use, and why do estimates shift so sharply across models and years?</p>          </div>
      </div>
    </section>`;

const CO2_BENCHMARKS = [
  { id: "p1", label: "1 person/yr · 5.51t", value: 5.51, dy: -3, anchor: "start" },
  { id: "a1", label: "1 American/yr · 18.08t", value: 18.08, dy: -3, anchor: "start" },
  { id: "c1", label: "1 car life · 63t", value: 63.0, dy: -3, anchor: "start" },
  { id: "p1k", label: "1k people/yr · 5,510t", value: 5510.0, dy: -3, anchor: "start" },
  { id: "a1k", label: "1k Americans/yr · 18,080t", value: 18080.0, dy: -3, anchor: "start" },
  { id: "c1k", label: "1k cars life · 63,000t", value: 63000.0, dy: -3, anchor: "start" }
];

const MODEL_LABEL_OFFSETS = {
  "AlexNet": { dx: 8, dy: 4, anchor: "start" },
  "VGG16": { dx: 8, dy: 4, anchor: "start" },
  "RoBERTa Large": { dx: -7, dy: -7, anchor: "end" },
  "GPT-3 175B (davinci)": { dx: -7, dy: 11, anchor: "end" },
  "Megatron-Turing NLG 530B": { dx: -7, dy: -6, anchor: "end" },
  "Falcon-180B": { dx: 8, dy: 10, anchor: "start" },
  "GPT-4 (Mar 2023)": { dx: -8, dy: -8, anchor: "end" },
  "Llama 3.1-405B": { dx: -8, dy: 12, anchor: "end" },
  "Grok 3": { dx: 0, dy: -10, anchor: "middle" },
  "Grok 4": { dx: 8, dy: 4, anchor: "start" }
};

function shortName(model) {
  return model
    .replace(" 175B (davinci)", "")
    .replace(" (Mar 2023)", "")
    .replace(" NLG 530B", "");
}

function hasValue(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === "number") return Number.isFinite(v);
  const s = String(v).trim();
  return s !== "" && s.toLowerCase() !== "unknown" && s.toLowerCase() !== "nan";
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-scatter-training");
  const raw = await d3.csv("data/09_scatter_training_compute_emissions_2012_2026.csv", d3.autoType);

  const allModels = raw
    .filter(d => Number.isFinite(d.training_compute_flop) && d.training_compute_flop > 0 && d.publication_date)
    .map(d => ({
      ...d,
      date: new Date(d.publication_date),
      isHighlighted: Boolean(d.is_fig143_highlighted),
      isGpt3: String(d.model).toLowerCase().includes("gpt-3")
    }))
    .sort((a, b) => a.date - b.date);

  const co2Models = allModels.filter(d => d.isHighlighted && Number.isFinite(d.fig143_co2e_tons) && d.fig143_co2e_tons > 0);

  let metricMode = "compute"; // "compute" | "co2"
  let selectedModel = null;

  frame.innerHTML = "";
  const container = d3.select(frame);

  const hud = container.append("div").attr("class", "fig09-hud");
  const controls = hud.append("div").attr("class", "fig09-controls");
  const btnCompute = controls.append("button").attr("type", "button").attr("class", "fig09-btn").text("Compute (FLOP)");
  const btnCo2 = controls.append("button").attr("type", "button").attr("class", "fig09-btn").text("Est. CO₂e");

  const legend = hud.append("div").attr("class", "fig09-legend");
  legend.html(`
    <span><i class="fig09-sw base"></i>All (${allModels.length})</span>
    <span><i class="fig09-sw co2"></i>10 CO₂e</span>
    <span><i class="fig09-sw water"></i>GPT-3 water</span>
  `);

  const width = 820;
  const height = 450;
  const margin = { top: 24, right: 24, bottom: 42, left: 68 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("class", "fig09-svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Frontier AI training compute and estimated CO2e emissions from 2012 to 2026.");

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const xAxisG = g.append("g").attr("class", "axis axis-x").attr("transform", `translate(0,${innerH})`);
  const yAxisG = g.append("g").attr("class", "axis axis-y");
  const yLabel = g.append("text").attr("class", "axis-label").attr("transform", "rotate(-90)").attr("x", -innerH / 2).attr("y", -52).attr("text-anchor", "middle");
  g.append("text").attr("class", "axis-label").attr("x", innerW / 2).attr("y", innerH + 34).attr("text-anchor", "middle").text("Publication date (2012–2026)");

  const refLinesG = g.append("g").attr("class", "fig09-ref-lines");
  const dotsG = g.append("g").attr("class", "fig09-dots");
  const labelsG = g.append("g").attr("class", "fig09-labels");

  // Hover bubble: only in Compute (FLOP) mode
  const hoverBubble = container.append("div").attr("class", "chart-tooltip fig09-hover-bubble").style("opacity", 0);

  // Click callout positioned above clicked point
  const pointCallout = container.append("div").attr("class", "fig09-point-callout").style("display", "none");

  const xScale = d3.scaleUtc()
    .domain([new Date("2012-01-01"), new Date("2026-12-31")])
    .range([0, innerW]);

  xAxisG.call(d3.axisBottom(xScale).ticks(d3.timeYear.every(2)).tickFormat(d3.utcFormat("%Y")));

  function fmtFlop(v) {
    return Number(v).toExponential(2).replace("e+", " × 10^");
  }

  function showHoverBubble(event, d) {
    if (metricMode !== "compute") return;
    const rect = frame.getBoundingClientRect();
    const xPos = event.clientX - rect.left + 10;
    const yPos = event.clientY - rect.top - 28;
    hoverBubble
      .text(d.model)
      .style("left", `${Math.max(8, Math.min(xPos, rect.width - 180))}px`)
      .style("top", `${Math.max(8, yPos)}px`)
      .style("opacity", 1);
  }

  function hideHoverBubble() {
    hoverBubble.style("opacity", 0);
  }

  function positionPointCallout(d, yScale) {
    if (!d) {
      pointCallout.style("display", "none");
      return;
    }

    const getVal = item => metricMode === "co2" ? item.fig143_co2e_tons : item.training_compute_flop;
    const cxSvg = margin.left + xScale(d.date);
    const cySvg = margin.top + yScale(getVal(d));

    const svgEl = svg.node();
    const frameRect = frame.getBoundingClientRect();
    const svgRect = svgEl.getBoundingClientRect();
    const scaleX = svgRect.width / width;
    const scaleY = svgRect.height / height;

    const px = (svgRect.left - frameRect.left) + cxSvg * scaleX;
    const py = (svgRect.top - frameRect.top) + cySvg * scaleY;

    const lines = [];
    if (hasValue(d.fig143_co2e_tons) && d.fig143_co2e_tons > 0) {
      lines.push(`<div><strong>Est. CO₂e:</strong> ${d3.format(",.2f")(d.fig143_co2e_tons).replace(/\.00$/, "")} t</div>`);
    }
    if (hasValue(d.training_compute_flop) && d.training_compute_flop > 0) {
      lines.push(`<div><strong>Compute:</strong> ${fmtFlop(d.training_compute_flop)} FLOP</div>`);
    }
    if (hasValue(d.organization)) {
      lines.push(`<div><strong>Org:</strong> ${d.organization}</div>`);
    }
    if (hasValue(d.training_power_w) && d.training_power_w > 0) {
      lines.push(`<div><strong>Power:</strong> ${d3.format(",.2f")(d.training_power_w / 1e6)} MW</div>`);
    }
    if (hasValue(d.training_time_h) && d.training_time_h > 0) {
      lines.push(`<div><strong>Training time:</strong> ${d3.format(",.0f")(d.training_time_h)} h</div>`);
    }
    if (d.isGpt3) {
      lines.push(`<div class="fig09-callout-water"><strong>Water (Li et al., Making AI Less Thirsty):</strong> 5.44M L (0.71M L on-site + 4.73M L off-site; ~1,287 MWh).</div>`);
    }

    pointCallout
      .style("display", "block")
      .html(`
        <div class="fig09-callout-head">
          <strong>${d.model}</strong>${hasValue(d.year) ? ` <span>(${d.year})</span>` : ""}
          <button type="button" class="fig09-callout-close" aria-label="Close">×</button>
        </div>
        ${lines.join("")}
      `);

    const calloutNode = pointCallout.node();
    const cw = calloutNode.offsetWidth || 250;
    const ch = calloutNode.offsetHeight || 95;

    const clampedLeft = Math.max(12, Math.min(px - cw / 2, frameRect.width - cw - 12));
    const placeAbove = (py - ch - 12) >= 8;
    const clampedTop = placeAbove
      ? Math.max(8, py - ch - 12)
      : Math.min(frameRect.height - ch - 12, py + 14);

    pointCallout
      .style("left", `${clampedLeft}px`)
      .style("top", `${clampedTop}px`);

    pointCallout.select(".fig09-callout-close").on("click", e => {
      e.stopPropagation();
      selectedModel = null;
      renderChart();
    });
  }

  function renderChart() {
    const isCo2 = metricMode === "co2";
    const dataset = isCo2 ? co2Models : allModels;

    if (isCo2) hideHoverBubble();

    btnCompute.attr("aria-pressed", !isCo2);
    btnCo2.attr("aria-pressed", isCo2);

    const yScale = isCo2
      ? d3.scaleLog().domain([0.005, 500000]).range([innerH, 0])
      : d3.scaleLog().domain([1e17, 1e27]).range([innerH, 0]).nice();

    const yAxis = isCo2
      ? d3.axisLeft(yScale).tickValues([0.01, 1, 100, 10000]).tickFormat(v => `${d3.format(",")(v)} t`)
      : d3.axisLeft(yScale).ticks(5, ".0e");

    yAxisG.transition().duration(200).call(yAxis);
    yLabel.text(isCo2 ? "Estimated training emissions (tCO₂e, log scale)" : "Training compute (FLOP, log scale)");

    const refData = isCo2 ? CO2_BENCHMARKS : [];
    const lines = refLinesG.selectAll("g.fig09-ref-row").data(refData, d => d.id);
    lines.exit().remove();

    const linesEnter = lines.enter().append("g").attr("class", "fig09-ref-row");
    linesEnter.append("line");
    linesEnter.append("text");

    const linesMerged = linesEnter.merge(lines);
    linesMerged.select("line")
      .attr("x1", 0)
      .attr("x2", innerW)
      .attr("y1", d => yScale(d.value))
      .attr("y2", d => yScale(d.value))
      .attr("class", d => `fig09-ref-line tier-${d.tier}`);

    linesMerged.select("text")
      .attr("x", 6)
      .attr("y", d => yScale(d.value) + d.dy)
      .attr("text-anchor", d => d.anchor)
      .attr("class", "fig09-ref-text")
      .text(d => d.label);

    const getVal = d => isCo2 ? d.fig143_co2e_tons : d.training_compute_flop;

    const circles = dotsG.selectAll("circle").data(dataset, d => `${d.model}-${d.publication_date}`);
    circles.exit().remove();

    const circlesMerged = circles.enter()
      .append("circle")
      .attr("cx", d => xScale(d.date))
      .attr("cy", d => yScale(getVal(d)))
      .merge(circles);

    circlesMerged
      .attr("class", d => {
        const cls = ["fig09-dot-pt"];
        if (d.isGpt3) cls.push("is-water");
        else if (d.isHighlighted || isCo2) cls.push("is-co2");
        if (selectedModel && selectedModel.model === d.model) cls.push("is-selected");
        return cls.join(" ");
      })
      .attr("r", d => (d.isHighlighted || isCo2) ? 6 : 3.8)
      .style("cursor", "pointer")
      .transition()
      .duration(200)
      .attr("cx", d => xScale(d.date))
      .attr("cy", d => yScale(getVal(d)));

    circlesMerged
      .on("pointerenter", (event, d) => {
        if (event.pointerType !== "touch") showHoverBubble(event, d);
      })
      .on("pointermove", (event, d) => {
        if (event.pointerType !== "touch") showHoverBubble(event, d);
      })
      .on("pointerleave", () => {
        hideHoverBubble();
      })
      .on("click", (event, d) => {
        event.stopPropagation();
        hideHoverBubble();
        selectedModel = (selectedModel && selectedModel.model === d.model) ? null : d;
        renderChart();
      });

    // Model labels on chart ONLY in CO2e view
    const labelData = isCo2 ? co2Models : [];
    const nameTexts = labelsG.selectAll("text").data(labelData, d => `${d.model}-${d.publication_date}`);
    nameTexts.exit().remove();

    const nameTextsMerged = nameTexts.enter()
      .append("text")
      .attr("class", "fig09-model-label")
      .merge(nameTexts);

    nameTextsMerged
      .text(d => shortName(d.model))
      .attr("text-anchor", d => (MODEL_LABEL_OFFSETS[d.model] && MODEL_LABEL_OFFSETS[d.model].anchor) || "start")
      .transition()
      .duration(200)
      .attr("x", d => xScale(d.date) + ((MODEL_LABEL_OFFSETS[d.model] && MODEL_LABEL_OFFSETS[d.model].dx) || 8))
      .attr("y", d => yScale(getVal(d)) + ((MODEL_LABEL_OFFSETS[d.model] && MODEL_LABEL_OFFSETS[d.model].dy) || -4));

    positionPointCallout(selectedModel, yScale);
  }

  btnCompute.on("click", () => {
    metricMode = "compute";
    renderChart();
  });

  btnCo2.on("click", () => {
    metricMode = "co2";
    renderChart();
  });

  svg.on("click", () => {
    if (selectedModel) {
      selectedModel = null;
      renderChart();
    }
  });

  renderChart();
}