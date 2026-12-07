import { figure } from "./figure.js";

const CSV_FILE = "08_bar_water_direct_vs_indirect_2023.csv";

export const section = `<section class="chart-section" id="water-us" aria-labelledby="water-us-title">
  <div class="container">
    <h2 id="water-us-title">How much water do US data centers use, on site and through the electricity they consume?</h2>
    <p class="chart-lede">Alongside the <strong>176 TWh</strong> of electricity traced in <a href="#sankey">Figure 7</a>, US data centers carry a two-part water footprint in 2023: <strong>direct water consumption</strong> evaporated on site for cooling (<strong>66.0 billion liters</strong>, or <strong>0.38 L/kWh</strong>), and <strong>indirect water consumption</strong> evaporated at power plants to generate that electricity (<strong>~795.5 billion liters</strong>, or <strong>4.52 L/kWh</strong>): roughly <strong>12 times</strong> the on-site total!</p>
    <figure class="figure">
      <div class="chart-frame" id="chart-water-us">
        <p class="chart-placeholder">Loading chart…</p>
      </div>
      <figcaption class="figure-caption">
        <p class="figure-title"><strong>Figure 8.</strong> Direct vs. indirect water consumption of US data centers (2023).</p>
        <details class="chart-data-details">
          <summary class="chart-data-summary">
            <span><strong>Data:</strong> LBNL 2024 US Data Center Energy Usage Report </span>
            <span aria-hidden="true">·</span>
            <a href="data/${CSV_FILE}" download>Download CSV</a>
            <span aria-hidden="true">·</span>
            <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
          </summary>
          <p class="chart-note">
            Values reflect 2023 US data center consumption (66.0 billion liters direct on-site and ~795.5 billion liters indirect at 4.52 L/kWh across 176 TWh; 861.5 billion liters combined) from LBNL's <em>2024 United States Data Center Energy Usage Report</em>. <br> On-site intensity (0.38 L/kWh) and category shares (7.7% vs. 92.3%) are derived from LBNL totals. <br>Within direct water use, hyperscale and colocation account for 84% (55.4B L) and enterprise/internal facilities for 16% (10.6B L).<br>
            Indirect water occurs at regional power plants (balancing authorities) and includes both thermoelectric cooling and hydroelectric reservoir evaporation, while excluding behind-the-meter generation and Power Purchase Agreements (PPAs). Figures measure water <em>consumption</em> (evaporated, not returned to the local watershed), not <em>withdrawal</em>. <br>Olympic swimming pool equivalents (2.5 million liters per standard 50m × 25m × 2m pool) are illustrative scale conversions.
          </p>
        </details>
      </figcaption>
    </figure>
    <div class="takeaway">
      <p class="takeaway-figure">344,600</p>
      <p class="takeaway-text"><strong>Olympic swimming pools</strong> of water were consumed for US data centers in 2023 (<strong>861.5 billion liters</strong> total): <strong>~318,200</strong> indirect (<strong>~795.5B L</strong>, <strong>92.3%</strong>) and <strong>26,400</strong> direct (<strong>66.0B L</strong>, <strong>7.7%</strong>), meaning indirect water use was roughly <strong>12 times</strong> direct consumption.</p>
    </div>
    <div class="chart-text">
      <p>Looking only at cooling towers on a data center campus misses more than nine-tenths of the water tied to its operation. On site, US facilities evaporated <strong>66.0 billion liters</strong> in 2023: <strong>84%</strong> of it concentrated in <strong>hyperscale and colocation</strong> facilities (<strong>55.4B L</strong>, versus <strong>10.6B L</strong> in enterprise and internal sites), which works out to roughly <strong>0.38 L per kWh</strong> of facility electricity. Yet generating the <strong>176 TWh</strong> powering those servers required another <strong>4.52 L/kWh</strong> across regional power grids, adding <strong>~795.5 billion liters</strong> off site, for a combined <strong>861.5 billion liters</strong>, or roughly <strong>344,600 Olympic swimming pools</strong>.</p>
      <p>Looking ahead, LBNL projects that direct on-site water consumption in <strong>hyperscale and colocation</strong> facilities alone could climb from <strong>55.4 billion liters</strong> in 2023 to between <strong>60 and 124 billion liters</strong> per year by <strong>2028</strong>: roughly <strong>24,000 to 49,600 Olympic swimming pools</strong> evaporated on site before even counting the electricity behind them. Further analysis of water demand and a closer US regional focus will be available on our upcoming <a href="../ChillGuysDataVis/time-distribution.html">time &amp; distribution charts page</a>.</p>    </div>
  </div>
</section>`;

export async function render(root) {
  const width = 880;
  const height = 215;
  const { rows, svg, legend } = await figure(root, "water-us", CSV_FILE, height, width);

  const data = rows.map(d => ({
    ...d,
    billion_liters: Number(d.billion_liters),
    share_of_total_pct: Number(d.share_of_total_pct),
    hyperscale_colocation_share_pct: d.hyperscale_colocation_share_pct ? Number(d.hyperscale_colocation_share_pct) : null
  }));
  if (!data.length) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reducedMotion ? 0 : 420;
  const ease = d3.easeCubicOut;

  legend.selectAll("*").remove();
  legend.style("display", "none");

  let selectedKey = null;

  const defaultSummary = "Select Direct or Indirect to view details.";
  const summary = d3.select(legend.node().parentNode)
    .insert("p", ".plot-scroll")
    .attr("class", "sankey-summary")
    .attr("aria-live", "polite")
    .text(defaultSummary);

  const description = svg.append("desc")
    .attr("id", "water-us-description")
    .text(defaultSummary);
  svg.attr("aria-describedby", "water-us-description");

  const directRow = data.find(d => d.component.toLowerCase().includes("direct"));
  const indirectRow = data.find(d => d.component.toLowerCase().includes("indirect"));
  const totalL = directRow.billion_liters + indirectRow.billion_liters;
  const directRatio = directRow.billion_liters / totalL;

  const margin = { top: 20, right: 24, bottom: 16, left: 24 };
  const innerW = width - margin.left - margin.right;
  const barY = 22;
  const barH = 42;
  const gap = 4;

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const wDirect = Math.max(68, (innerW - gap) * directRatio);
  const wIndirect = innerW - gap - wDirect;
  const xIndirect = wDirect + gap;

  g.append("text")
    .attr("class", "water-seg-title")
    .attr("x", 0)
    .attr("y", barY - 7)
    .text("Direct");

  g.append("text")
    .attr("class", "water-seg-title")
    .attr("x", xIndirect)
    .attr("y", barY - 7)
    .text("Indirect");

  const rectDirect = g.append("rect")
    .attr("class", "water-seg water-direct")
    .attr("x", 0)
    .attr("y", barY)
    .attr("height", barH)
    .attr("rx", 4)
    .attr("width", reducedMotion ? wDirect : 4)
    .attr("tabindex", 0)
    .attr("role", "button")
    .attr("aria-pressed", "false")
    .attr("aria-label", `Direct: ${directRow.share_of_total_pct}%, ${directRow.billion_liters.toFixed(1)} billion liters.`);

  const rectIndirect = g.append("rect")
    .attr("class", "water-seg water-indirect")
    .attr("x", xIndirect)
    .attr("y", barY)
    .attr("height", barH)
    .attr("rx", 4)
    .attr("width", reducedMotion ? wIndirect : 0)
    .attr("tabindex", 0)
    .attr("role", "button")
    .attr("aria-pressed", "false")
    .attr("aria-label", `Indirect: ${indirectRow.share_of_total_pct}%, ~${indirectRow.billion_liters.toFixed(1)} billion liters.`);

  if (!reducedMotion) {
    rectDirect.transition().duration(duration).ease(ease).attr("width", wDirect);
    rectIndirect.transition().delay(90).duration(duration).ease(ease).attr("width", wIndirect);
  }

  const hypPct = directRow.hyperscale_colocation_share_pct || 84;
  const entPct = 100 - hypPct;
  const hypL = (directRow.billion_liters * hypPct / 100).toFixed(1);
  const entL = (directRow.billion_liters * entPct / 100).toFixed(1);
  const dashedX = wDirect * (hypPct / 100);

  const insideDashedG = g.append("g")
    .attr("class", "water-inside-dashed")
    .style("opacity", 0)
    .attr("pointer-events", "none");

  insideDashedG.append("line")
    .attr("class", "water-inside-dashed-line")
    .attr("x1", dashedX)
    .attr("x2", dashedX)
    .attr("y1", barY + 3)
    .attr("y2", barY + barH - 3);

  g.append("text")
    .attr("class", "water-inside-pct value-label")
    .attr("x", wDirect / 2)
    .attr("y", barY + barH / 2 + 4.5)
    .attr("text-anchor", "middle")
    .text(`${directRow.share_of_total_pct.toFixed(1)}%`);

  g.append("text")
    .attr("class", "water-inside-pct value-label")
    .attr("x", xIndirect + wIndirect / 2)
    .attr("y", barY + barH / 2 + 4.5)
    .attr("text-anchor", "middle")
    .text(`${indirectRow.share_of_total_pct.toFixed(1)}%`);

  const bracketTop = barY + barH + 12;
  const bracketTick = 8;

  g.append("path")
    .attr("class", "water-total-bracket")
    .attr("d", `M 0 ${bracketTop - bracketTick / 2} L 0 ${bracketTop + bracketTick / 2} M 0 ${bracketTop} L ${innerW} ${bracketTop} M ${innerW} ${bracketTop - bracketTick / 2} L ${innerW} ${bracketTop + bracketTick / 2}`);

  g.append("text")
    .attr("class", "water-total-hero value-label")
    .attr("x", innerW / 2)
    .attr("y", bracketTop + 26)
    .attr("text-anchor", "middle")
    .text(`TOTAL: ${totalL.toFixed(1)}B LITERS`);

  const bubbleG = g.append("g")
    .attr("class", "water-bubble")
    .style("opacity", 0)
    .attr("pointer-events", "none");

  const bubbleBox = bubbleG.append("rect")
    .attr("class", "water-bubble-box")
    .attr("rx", 4);

  const bubbleTip = bubbleG.append("path")
    .attr("class", "water-bubble-tip");

  const bubbleLine1 = bubbleG.append("text")
    .attr("class", "water-bubble-text water-bubble-title value-label");

  const bubbleLine2 = bubbleG.append("text")
    .attr("class", "water-bubble-text water-bubble-sub value-label");

  function updateState(key) {
    if (!key) {
      bubbleG.transition().duration(150).ease(ease).style("opacity", 0);
      insideDashedG.transition().duration(150).ease(ease).style("opacity", 0);
      rectDirect.classed("is-selected", false).classed("is-dimmed", false).attr("aria-pressed", "false");
      rectIndirect.classed("is-selected", false).classed("is-dimmed", false).attr("aria-pressed", "false");
      summary.text(defaultSummary);
      return;
    }

    const isDirect = key === "direct";
    rectDirect
      .classed("is-selected", isDirect)
      .classed("is-dimmed", !isDirect)
      .attr("aria-pressed", String(isDirect));
    rectIndirect
      .classed("is-selected", !isDirect)
      .classed("is-dimmed", isDirect)
      .attr("aria-pressed", String(!isDirect));

    insideDashedG.transition().duration(200).ease(ease)
      .style("opacity", isDirect ? 1 : 0);

    const anchorX = isDirect ? wDirect / 2 : xIndirect + wIndirect / 2;
    const by = bracketTop + 38;

    if (isDirect) {
      const bw = 340;
      const bh = 48;
      const bx = Math.min(Math.max(0, anchorX - bw / 2), innerW - bw);
      const tipX = Math.min(Math.max(bx + 16, anchorX), bx + bw - 16);

      bubbleBox.attr("x", bx).attr("y", by).attr("width", bw).attr("height", bh);
      bubbleTip.attr("d", `M ${tipX - 6} ${by} L ${tipX} ${by - 6} L ${tipX + 6} ${by} Z`);

      bubbleLine1
        .attr("x", bx + bw / 2)
        .attr("y", by + 19)
        .attr("text-anchor", "middle")
        .text(`${directRow.billion_liters.toFixed(1)} Billion liters`);

      bubbleLine2
        .attr("x", bx + bw / 2)
        .attr("y", by + 37)
        .attr("text-anchor", "middle")
        .text(`Hyperscale & Colo: ${hypPct}% (${hypL}B L) · Enterprise: ${entPct}% (${entL}B L)`);

      const msg = `Direct: ${directRow.billion_liters.toFixed(1)} Billion liters.`;
      summary.text(msg);
      description.text(msg);
    } else {
      const bw = 186;
      const bh = 32;
      const bx = Math.min(Math.max(0, anchorX - bw / 2), innerW - bw);
      const tipX = Math.min(Math.max(bx + 16, anchorX), bx + bw - 16);

      bubbleBox.attr("x", bx).attr("y", by).attr("width", bw).attr("height", bh);
      bubbleTip.attr("d", `M ${tipX - 6} ${by} L ${tipX} ${by - 6} L ${tipX + 6} ${by} Z`);

      bubbleLine1
        .attr("x", bx + bw / 2)
        .attr("y", by + 20.5)
        .attr("text-anchor", "middle")
        .text(`~${indirectRow.billion_liters.toFixed(1)} Billion liters`);

      bubbleLine2.text("");

      const msg = `Indirect: ~${indirectRow.billion_liters.toFixed(1)} Billion liters.`;
      summary.text(msg);
      description.text(msg);
    }

    bubbleG.transition().duration(160).ease(ease).style("opacity", 1);
  }

  function toggleKey(key) {
    selectedKey = selectedKey === key ? null : key;
    updateState(selectedKey);
  }

  rectDirect
    .on("mouseenter focus", () => {
      if (!selectedKey) updateState("direct");
    })
    .on("mouseleave blur", () => {
      if (!selectedKey) updateState(null);
    })
    .on("click keydown", event => {
      if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggleKey("direct");
    });

  rectIndirect
    .on("mouseenter focus", () => {
      if (!selectedKey) updateState("indirect");
    })
    .on("mouseleave blur", () => {
      if (!selectedKey) updateState(null);
    })
    .on("click keydown", event => {
      if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggleKey("indirect");
    });
}