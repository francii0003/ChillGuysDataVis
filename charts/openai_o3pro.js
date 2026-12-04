const CSV_PATH = "data/12_openai_o3pro.csv";
const GLASS_ML = 200;

export const section = `<section class="chart-section" id="openai_o3pro" aria-labelledby="openai_o3pro-title">
      <div class="container">
        <h2 id="openai_o3pro-title">How many glasses of water does a single model use across everyday tasks?</h2>
        <p class="chart-lede"><strong>Extra chart:</strong> Even though this is not strictly a time-distribution view, it is ideal for showing that &ldquo;how much water does AI use?&rdquo; is really a big <em>&ldquo;it depends&rdquo;</em>, and the very first factor it depends on is <strong>what we actually ask</strong>. Focusing on <strong>OpenAI o3-pro</strong> (<strong>188.99 mL</strong> per medium-length prompt in <a href="#chart-prompt_water">Figure 11</a>), water demand scales from a quick sip on short questions to nearly <strong>10 glasses</strong> (~1.89 L) across a 10-prompt study or coding session.</p>        <figure class="figure">
          <div class="chart-frame" id="chart-openai_o3pro">
            <p class="chart-placeholder">Loading chart…</p>
          </div>
          <figcaption class="figure-caption">
            <p class="figure-title"><strong>Figure 12.</strong> Water consumption of <strong>OpenAI o3-pro</strong> across 7 everyday prompt scenarios, measured in <strong>200 mL glasses</strong>.</p>
            <details class="chart-data-details">
              <summary class="chart-data-summary">
                <span><strong>Data:</strong> How Hungry is AI?</span>
                <span aria-hidden="true">·</span>
                <a href="${CSV_PATH}" download>Download CSV</a>
                <span aria-hidden="true">·</span>
                <span class="notes-toggle">Notes <span class="plus-icon" aria-hidden="true">+</span></span>
              </summary>
              <p class="chart-note">
                Each glass represents <strong>200 mL</strong> of water. The <strong>Medium prompt</strong> row (<strong>188.99 mL</strong>, 1,000 input / 1,000 output tokens) matches the benchmark value for <strong>OpenAI o3-pro</strong> in Figure 11; other scenarios are scaled proportionally by token workload under the same reasoning profile, grid mix, and cooling setup.
              </p>
            </details>
          </figcaption>
        </figure>
        <div class="takeaway">
          <p class="takeaway-figure">9.45 glasses<strong class="takeaway-subfigure">30-min study or coding session</strong></p>
          <p class="takeaway-text">Estimated water consumption for half an hour of reasoning-heavy study or coding (10 medium prompts, <strong>1,889.90 mL</strong> total across <strong>200 mL</strong> glasses).</p>
        </div>
        <div class="chart-text">
          <p><strong>Same model, very different footprint:</strong> Using <strong>OpenAI o3-pro</strong> as a single reference point shows how much task length and reasoning depth shape water demand, from <strong>~38 mL</strong> on a short question to <strong>188.99 mL</strong> on a medium prompt and <strong>~416 mL</strong> on a long document analysis.</p>
          <p><strong>Sessions add up fast:</strong> Single-prompt numbers look small in isolation, yet a single 10-prompt coding or study session on a heavy reasoning model accumulates <strong>~1.89 liters</strong> of water, roughly <strong>9.5 glasses</strong> of 200 mL.</p>
          <p>What we ask is only the first <em>&ldquo;it depends&rdquo;</em>: <a href="#wue_seasonal">the next chart</a> turns to <strong>where and when</strong> that compute runs, looking at how water efficiency shifts across US cities with their seasonal climate and power grid.</p>
          </div>
      </div>
    </section>`;

function hasNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function appendGlassSvg(parentSelection, { fillRatio, gradId, clipId, index }) {
  const clamped = Math.max(0, Math.min(1, fillRatio));
  const w = 16;
  const h = 21;

  // Mini trapezoidal glass inside viewBox 0 0 16 21
  const glassPath = "M2.8 2.4 L13.2 2.4 L11.5 18.8 Q11.3 19.8 10.3 19.8 L5.7 19.8 Q4.7 19.8 4.5 18.8 Z";
  const waterTopY = 18.8 - clamped * 15;
  const waterH = Math.max(0, 19.8 - waterTopY);

  const svg = parentSelection.append("svg")
    .attr("class", "fig12-glass-svg")
    .attr("viewBox", `0 0 ${w} ${h}`)
    .attr("width", w)
    .attr("height", h)
    .attr("aria-hidden", "true");

  const defs = svg.append("defs");

  const clip = defs.append("clipPath")
    .attr("id", `${clipId}-${index}`);
  clip.append("path")
    .attr("d", glassPath);

  const grad = defs.append("linearGradient")
    .attr("id", `${gradId}-${index}`)
    .attr("x1", "0%")
    .attr("y1", "0%")
    .attr("x2", "0%")
    .attr("y2", "100%");

  grad.append("stop")
    .attr("offset", "0%")
    .attr("stop-color", "#38bdf8");

  grad.append("stop")
    .attr("offset", "55%")
    .attr("stop-color", "#0284c7");

  grad.append("stop")
    .attr("offset", "100%")
    .attr("stop-color", "#1d4ed8");

  const waterGroup = svg.append("g")
    .attr("clip-path", `url(#${clipId}-${index})`);

  if (clamped > 0) {
    waterGroup.append("rect")
      .attr("class", "fig12-water-body")
      .attr("x", 1.8)
      .attr("y", waterTopY)
      .attr("width", 12.4)
      .attr("height", waterH + 1)
      .attr("fill", `url(#${gradId}-${index})`);

    if (clamped > 0.08) {
      waterGroup.append("line")
        .attr("class", "fig12-water-meniscus")
        .attr("x1", 2.8)
        .attr("x2", 13.2)
        .attr("y1", waterTopY)
        .attr("y2", waterTopY);
    }

    waterGroup.append("circle")
      .attr("class", "fig12-bubble")
      .attr("cx", 6.2)
      .attr("cy", Math.min(17.2, waterTopY + 3.8))
      .attr("r", 0.75);
  }

  svg.append("path")
    .attr("class", "fig12-glass-shine")
    .attr("d", "M4.8 4.4 L5.5 17.2");

  svg.append("path")
    .attr("class", "fig12-glass-outline")
    .attr("d", glassPath);

  svg.append("line")
    .attr("class", "fig12-glass-rim")
    .attr("x1", 2.5)
    .attr("x2", 13.5)
    .attr("y1", 2.4)
    .attr("y2", 2.4);
}

export async function render(sectionRoot) {
  const frame = sectionRoot.querySelector("#chart-openai_o3pro");
  const raw = await d3.csv(CSV_PATH, d3.autoType);

  const rows = raw
    .filter(d => d && d.scenario && hasNum(d.water_ml))
    .map(d => {
      const ml = Number(d.water_ml);
      const glasses = hasNum(d.glasses_200ml) ? Number(d.glasses_200ml) : ml / GLASS_ML;
      return {
        id: String(d.id || d.scenario),
        scenario: String(d.scenario).trim(),
        subtitle: String(d.subtitle || "").trim(),
        tokenProfile: String(d.token_profile || "").trim(),
        ml,
        glasses,
        isBenchmark: Boolean(d.is_benchmark)
      };
    });

  frame.innerHTML = "";
  const root = d3.select(frame);

  const header = root.append("div").attr("class", "fig12-top");
  header.append("span")
    .attr("class", "fig12-unit-pill")
    .text("1 full glass = 200 mL · Model: OpenAI o3-pro");

  const list = root.append("div")
    .attr("class", "fig12-list")
    .attr("role", "list")
    .attr("aria-label", "Water consumption in 200 mL glasses across 7 OpenAI o3-pro scenarios");

  rows.forEach((row, rowIdx) => {
    const rowEl = list.append("div")
      .attr("class", `fig12-row${row.isBenchmark ? " is-benchmark" : ""}`)
      .attr("role", "listitem");

    const infoEl = rowEl.append("div").attr("class", "fig12-info");
    const titleEl = infoEl.append("div").attr("class", "fig12-title-line");
    titleEl.append("span").attr("class", "fig12-scenario").text(row.scenario);

    if (row.subtitle) {
      const subEl = infoEl.append("div").attr("class", "fig12-sub");
      if (row.isBenchmark) {
        subEl.html(`${row.subtitle}`);
      } else {
        subEl.text(row.subtitle);
      }
    }

    const visualEl = rowEl.append("div").attr("class", "fig12-glasses");
    const fullCount = Math.floor(row.glasses);
    const remainder = row.glasses - fullCount;

    const totalSlots = fullCount + (remainder > 0.01 ? 1 : 0);

    for (let i = 0; i < totalSlots; i++) {
      let fill = 0;
      if (i < fullCount) {
        fill = 1;
      } else if (i === fullCount && remainder > 0.01) {
        fill = remainder;
      }

      appendGlassSvg(visualEl, {
        fillRatio: fill,
        gradId: `fig12-grad-${row.id}`,
        clipId: `fig12-clip-${row.id}`,
        index: `${rowIdx}-${i}`
      });
    }

    const metricEl = rowEl.append("div").attr("class", "fig12-metric");
    metricEl.append("div")
      .attr("class", "fig12-ml")
      .text(`${row.ml >= 1000 ? d3.format(",.0f")(row.ml) : row.ml.toFixed(1)} mL`);
    metricEl.append("div")
      .attr("class", "fig12-glasses-lbl")
      .text(`${row.glasses.toFixed(2)} glasses`);
  });
}