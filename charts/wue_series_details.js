import { cityLabel } from "./wue_city_comparison.js";

export function createWueSeriesDetails(root, id) {
  const frame = root.node();
  const hover = root.append("div")
    .attr("class", "fig09-hover-bubble fig15-hover-pill")
    .attr("aria-hidden", "true")
    .style("opacity", 0);

  const callout = root.append("div")
    .attr("id", `${id}-details`)
    .attr("class", "fig09-point-callout")
    .attr("role", "region")
    .attr("aria-label", "WUE details")
    .style("display", "none");

  const header = callout.append("div").attr("class", "fig09-callout-head");
  const name = header.append("strong");
  const metric = header.append("span");
  const closeButton = header.append("button")
    .attr("type", "button")
    .attr("class", "fig09-callout-close")
    .attr("aria-label", "Close details")
    .text("×");
  const value = callout.append("div");
  const range = callout.append("div").attr("class", "fig09-callout-water");
  let pinned = null;

  function place(overlay, clientX, clientY, offsetY) {
    const rect = frame.getBoundingClientRect();
    const node = overlay.node();
    const left = Math.max(8, Math.min(clientX - rect.left + 12, rect.width - node.offsetWidth - 8));
    const top = Math.max(8, Math.min(clientY - rect.top + offsetY, rect.height - node.offsetHeight - 8));
    overlay.style("left", `${left}px`).style("top", `${top}px`);
  }

  function closeDetails(restoreFocus = false) {
    if (!pinned) return;

    const trigger = pinned;
    d3.select(trigger).attr("aria-expanded", "false");
    callout.style("display", "none");
    pinned = null;
    document.removeEventListener("click", closeOutside);
    document.removeEventListener("keydown", closeOnEscape);
    if (restoreFocus && trigger.isConnected) trigger.focus({ preventScroll: true });
  }

  function closeOutside(event) {
    if (!frame.contains(event.target)) closeDetails();
  }

  function closeOnEscape(event) {
    if (event.key === "Escape") closeDetails(callout.node().contains(document.activeElement));
  }

  closeButton.on("click", event => {
    event.stopPropagation();
    closeDetails(true);
  });

  function openDetails(trigger, series, point, metricLabel, clientX, clientY, byKeyboard) {
    if (pinned === trigger) {
      closeDetails();
      return;
    }
    closeDetails();
    pinned = trigger;
    d3.select(trigger).attr("aria-expanded", "true");
    hover.style("opacity", 0);

    const [low, high] = d3.extent(series.points, d => d.value);
    name.text(cityLabel(series.name));
    metric.text(metricLabel);
    value.text(`${point.monthLabel}: ${point.value.toFixed(2)} L/kWh`);
    range.text(`Monthly range: ${low.toFixed(2)}–${high.toFixed(2)} L/kWh`);
    callout.style("display", "block");
    place(callout, clientX, clientY, -24);
    document.addEventListener("click", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    if (byKeyboard) closeButton.node().focus({ preventScroll: true });
  }

  function bind(groups, { highlight, position, metricLabel }) {
    groups.attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-label", s => `WUE details for ${cityLabel(s.name)}`)
      .attr("aria-expanded", "false")
      .attr("aria-controls", `${id}-details`)
      .on("pointerenter.details", function (event, series) {
        if (event.pointerType === "touch") return;
        highlight(series.name);
        if (pinned === this) return;
        hover.text(cityLabel(series.name)).style("opacity", 1);
        place(hover, event.clientX, event.clientY, -28);
      })
      .on("pointermove.details", function (event) {
        if (event.pointerType !== "touch" && pinned !== this) {
          place(hover, event.clientX, event.clientY, -28);
        }
      })
      .on("pointerleave.details", () => {
        highlight(null);
        hover.style("opacity", 0);
      })
      .on("focus.details", function (_, series) {
        if (this.matches(":focus-visible")) highlight(series.name);
      })
      .on("blur.details", () => highlight(null))
      .on("click.details", function (event, series) {
        event.stopPropagation();
        const [x, y] = d3.pointer(event, this);
        const point = d3.least(series.points, d => {
          const [px, py] = position(d);
          return (px - x) ** 2 + (py - y) ** 2;
        });
        openDetails(this, series, point, metricLabel, event.clientX, event.clientY, false);
      })
      .on("keydown.details", function (event, series) {
        if (event.repeat || !["Enter", " "].includes(event.key)) return;
        event.preventDefault();
        const point = d3.greatest(series.points, d => d.value);
        const [x, y] = position(point);
        const screenPoint = new DOMPoint(x, y).matrixTransform(this.getScreenCTM());
        openDetails(this, series, point, metricLabel, screenPoint.x, screenPoint.y, true);
      });
  }

  return {
    bind,
    reset() {
      closeDetails();
      hover.style("opacity", 0);
    }
  };
}
