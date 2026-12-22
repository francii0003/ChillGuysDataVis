// Shared renderer for the modules M2–M6. No tile server or interpolation.
const dataDir = new URL('../data/local-spatial/', import.meta.url);

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

const svg = (tag, attrs = {}, text) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (text !== undefined) e.textContent = text;
  return e;
};

const valid = Number.isFinite;
const fmt = (x, n = 2) => (valid(x) ? x.toFixed(n) : '—');
const signed = (x, n = 2) => (valid(x) ? `${x > 0 ? '+' : ''}${x.toFixed(n)}` : '—');

const C = {
  ink: '#25282a',
  green: '#006c4d',
  after: '#b86b53',
  water: '#91bacf',
  missing: '#d4d4d4'
};

const distColors = ['#542788', '#8773ae', '#b2a5ce', '#dcd7e8', '#f1f0e7'];
const distLabels = ['0–0.5 km', '0.5–1 km', '1–2 km', '2–5 km', '≥5 km'];
const catColors = ['#24664d', '#b7cf9b', '#b86b53', '#7ba9c4', '#dedbd2'];
const catLabels = ['Trees & shrubs', 'Grass & crops', 'Built-up', 'Water & wetlands', 'Other land'];
const div = ['#2166ac', '#92c5de', '#f7f7f7', '#f4a582', '#b2182b'];

const scales = {
  lst: {
    lo: 15,
    hi: 50,
    colors: ['#160b39', '#4a0c6b', '#932567', '#dd513a', '#fba40a', '#fcffa4'],
    unit: '°C',
    delta: 12
  },
  ndvi: {
    lo: 0,
    hi: 1,
    colors: ['#eee5d3', '#b7cc8d', '#57935e', '#14543c'],
    unit: 'NDVI',
    delta: 0.4
  },
  anomaly: {
    lo: -10,
    hi: 10,
    colors: div,
    unit: '°C',
    delta: 8
  },
  impervious: {
    lo: 0,
    hi: 100,
    colors: ['#f2eee5', '#c6a691', '#a75b48', '#632b26'],
    unit: '%',
    delta: 50
  }
};

const categorical = (colors, labels) => ({ colors, labels, category: true });
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

function rgba(v, s, water) {
  if (!valid(v)) return [...rgb(water ? C.water : C.missing), 255];
  if (s.category) return [...rgb(s.colors[v - 1] || C.missing), 255];
  const t = Math.max(0, Math.min(1, (v - s.lo) / (s.hi - s.lo))) * (s.colors.length - 1);
  const i = Math.min(s.colors.length - 2, Math.floor(t));
  const f = t - i;
  return [
    ...rgb(s.colors[i]).map((x, j) => Math.round(x + f * (rgb(s.colors[i + 1])[j] - x))),
    255
  ];
}

function band(v) {
  return !valid(v) ? null : v < 500 ? 1 : v < 1000 ? 2 : v < 2000 ? 3 : v < 5000 ? 4 : 5;
}

function years(D, k) {
  return D.preview || k === 'impervious' ? ['2014', '2024'] : ['2014–2016', '2022–2024'];
}

function paired(p) {
  return {
    before: p.before.map((v, i) => (valid(v) && valid(p.after[i]) ? v : null)),
    after: p.after.map((v, i) => (valid(v) && valid(p.before[i]) ? v : null)),
    change: p.before.map((v, i) => (valid(v) && valid(p.after[i]) ? p.after[i] - v : null))
  };
}

let promise;

async function read(name, optional = false) {
  try {
    const r = await fetch(new URL(name, dataDir));
    if (!r.ok) throw Error(`${name}: HTTP ${r.status}`);
    return await r.json();
  } catch (e) {
    if (optional) return null;
    throw e;
  }
}

function validate(d) {
  const n = d.width * d.height;
  return (
    d.schema === 2 &&
    Number.isInteger(n) &&
    n > 0 &&
    Array.isArray(d.distance) &&
    d.distance.length === n &&
    Array.isArray(d.points) &&
    ['lst', 'ndvi'].every(k => d.periods?.[k]?.before?.length === n && d.periods[k].after?.length === n)
  );
}

export function load() {
  return (promise ??= (async () => {
    const p = await read('preview.json');
    const a = await read('annual.json', true);
    const g = await read('context.json', true);
    if (!validate(p)) throw Error('Invalid observed preview');
    const annual =
      a &&
      validate(a) &&
      a.periods?.anomaly?.before?.length === a.width * a.height &&
      Object.keys(a.annual || {}).length === 11;
    const d = annual ? a : p;
    d.preview = !annual;
    d.context = g;
    return d;
  })());
}

export function section(id, title, lede, number, caption, notes) {
  return `<section class="chart-section cg-local" id="${id}" aria-labelledby="${id}-title">
    <div class="container">
      <h2 id="${id}-title">${title}</h2>
      <p class="chart-lede">${lede}</p>
      <figure class="figure">
        <div class="chart-frame cg-frame" data-chart>
          <p class="chart-placeholder">Loading local observations…</p>
        </div>
        <figcaption class="figure-caption">
          <p class="figure-title"><strong>${number === 'Methodology' ? 'Methodology.' : 'Map ' + number + '.'}</strong> ${caption}</p>
          <details class="chart-data-details">
            <summary class="chart-data-summary">
              <span class="notes-toggle">Notes &amp; Sources<span class="plus-icon" aria-hidden="true">+</span></span>
            </summary>
            <p class="chart-note">${notes}</p>
            <p><a href="data/local-spatial/analysis.json" download>Original observed grids</a> · <a href="data/local-spatial/paired-distance.csv" download>Preview summary CSV</a> · <a href="data/local-spatial/worldcover-meta.json" download>ESA metadata</a></p>
          </details>
        </figcaption>
      </figure>
      <div data-takeaway></div>
    </div>
  </section>`;
}

function rootOf(root) {
  const r = root.querySelector('[data-chart]');
  r.replaceChildren();
  return r;
}

function note(root, text) {
  root.append(el('p', 'cg-note', text));
}

function takeaway(root, value, label, body) {
  const target = root.querySelector('[data-takeaway]');
  if (!target) return;
  const wrap = el('div', 'takeaway');
  const p = el('p', 'takeaway-figure', value);
  p.append(el('strong', 'takeaway-subfigure', label));
  wrap.append(p, el('p', 'takeaway-text', body));
  target.replaceChildren(wrap);
}

function controls() {
  return el('div', 'cg-controls');
}

function toggle(parent, label, checked, change) {
  const l = el('label', 'cg-toggle');
  const i = el('input');
  i.type = 'checkbox';
  i.checked = checked;
  i.onchange = () => change(i.checked);
  l.append(i, document.createTextNode(label));
  parent.append(l);
  return i;
}

function buttons(parent, options, initial, change) {
  const g = el('div', 'cg-buttons');
  g.setAttribute('role', 'group');
  const bs = options.map(([v, label]) => {
    const b = el('button', 'cg-btn', label);
    b.type = 'button';
    b.onclick = () => {
      set(v);
      change(v);
    };
    g.append(b);
    return [v, b];
  });
  function set(v) {
    bs.forEach(([k, b]) => {
      b.classList.toggle('is-active', k === v);
      b.setAttribute('aria-pressed', String(k === v));
    });
  }
  set(initial);
  parent.append(g);
  return set;
}

function legend(s, withWater = true) {
  const root = el('div', 'cg-legend');
  if (s.category) {
    const entries = el('div', 'cg-legend-items');
    s.labels.forEach((v, i) => entries.append(key(v, s.colors[i])));
    root.append(entries);
  } else {
    const ramp = el('div', 'cg-ramp');
    ramp.style.background = `linear-gradient(to right,${s.colors.join(',')})`;
    const ticks = el('div', 'cg-ticks');
    [s.lo, (s.lo + s.hi) / 2, s.hi].forEach((v, i) =>
      ticks.append(el('span', '', `${i === 0 ? '≤' : i === 2 ? '≥' : ''}${+v.toFixed(2)} ${s.unit}`))
    );
    const words = el('div', 'cg-scale-words');
    const ends =
      s.unit === 'NDVI'
        ? ['Lower greenness', 'Higher greenness']
        : s === scales.anomaly
          ? ['Cooler than rural areas', 'Hotter than rural areas']
          : s.unit === '°C'
            ? ['Cooler surfaces', 'Hotter surfaces']
            : ['Less paved or built over', 'More paved or built over'];
    words.append(el('span', '', ends[0]), el('span', '', ends[1]));
    root.append(words, ramp, ticks);
  }
  const meta = el('div', 'cg-legend-items');
  if (withWater) meta.append(key('Water / excluded wetlands', C.water));
  meta.append(
    key('No usable observations', C.missing),
    key('Mapped data center site', '#ffffff', true)
  );
  root.append(meta);
  return root;
}

function key(label, c, dot = false) {
  const span = el('span', 'cg-key');
  const sw = el('i', dot ? 'cg-dot' : 'cg-swatch');
  sw.style.background = c;
  span.append(sw, document.createTextNode(label));
  return span;
}

// Shared distance selection: hovering previews a band, clicking locks it.
let selectedBand = null;
let hoveredBand = null;
const bandSubscribers = new Set();

function activeBand() {
  return hoveredBand ?? selectedBand;
}

function publishBand() {
  bandSubscribers.forEach(fn => fn(activeBand(), selectedBand));
}

function hoverBand(b) {
  hoveredBand = b;
  publishBand();
}

function selectBand(b) {
  selectedBand = selectedBand === b ? null : b;
  hoveredBand = null;
  publishBand();
}

function clearBand() {
  selectedBand = null;
  hoveredBand = null;
  publishBand();
}

function subscribeBand(fn) {
  bandSubscribers.add(fn);
  fn(activeBand(), selectedBand);
}

function matchesContext(D) {
  return D.context && JSON.stringify(D.context.transform) === JSON.stringify(D.transform);
}

function siteName(p) {
  return p && p.name && p.name.trim() && !/^(n\/?a|unknown)$/i.test(p.name.trim())
    ? p.name
    : 'Mapped data center site';
}

function mapPanel(D, title, a, s, state, notify, opts = {}) {
  const panel = el('div', 'cg-map-panel');
  const head = el('header', 'cg-panel-head');
  head.append(
    el('h3', '', title),
    el('p', '', 'Each square represents ' + D.resolution_m + ' × ' + D.resolution_m + ' m')
  );
  panel.append(head);

  const wrap = el('div', 'cg-map-wrap');
  const canvas = el('canvas');
  const overlay = el('canvas', 'cg-overlay');
  const tip = el('div', 'cg-map-tip');

  canvas.width = D.width;
  canvas.height = D.height;
  overlay.width = D.width * 4;
  overlay.height = D.height * 4;
  wrap.style.aspectRatio = `${D.width}/${D.height}`;

  canvas.tabIndex = 0;
  canvas.setAttribute(
    'aria-label',
    `${title}. Hover or tap to inspect; use arrow keys to move, Enter to lock, Escape to clear.`
  );
  overlay.setAttribute('aria-hidden', 'true');
  tip.hidden = true;
  tip.setAttribute('aria-hidden', 'true');
  wrap.append(canvas, overlay, tip);
  panel.append(wrap);

  const ctx = canvas.getContext('2d');
  const im = ctx.createImageData(D.width, D.height);
  const oc = overlay.getContext('2d');
  let idx = null;
  let site = null;
  let highlight = null;

  const base = a.map((v, i) => rgba(v, s, opts.water !== false && D.water?.[i] === 1));

  function paint() {
    for (let i = 0; i < a.length; i++) {
      let c = base[i];
      if (opts.distance && highlight !== null && a[i] !== highlight) {
        c = c.slice(0, 3).map(v => Math.round(v * 0.35 + 244 * 0.65)).concat(255);
      }
      im.data.set(c, i * 4);
    }
    ctx.putImageData(im, 0, 0);
    draw();
  }

  function draw() {
    oc.clearRect(0, 0, overlay.width, overlay.height);
    oc.save();
    oc.scale(4, 4);

    const screenWidth = wrap.clientWidth || D.width;
    const factor = D.width / screenWidth;
    const r = Math.max(1.05, 3.0 * factor);

    if (state.points) {
      for (const p of D.points) {
        oc.beginPath();
        oc.arc(p.x, p.y, r, 0, Math.PI * 2);
        oc.fillStyle = '#ffffff';
        oc.fill();
        oc.strokeStyle = '#25282a';
        oc.lineWidth = Math.max(0.35, 1.05 * factor);
        oc.stroke();

        oc.beginPath();
        oc.arc(p.x, p.y, r * 0.36, 0, Math.PI * 2);
        oc.fillStyle = '#25282a';
        oc.fill();
      }
    }

    oc.font = 'bold 4px Arial';
    oc.lineJoin = 'round';
    for (const p of D.labels || []) {
      oc.strokeStyle = 'white';
      oc.lineWidth = 0.9;
      oc.strokeText(p.name, p.x + 1.6, p.y);
      oc.fillStyle = C.ink;
      oc.fillText(p.name, p.x + 1.6, p.y);
    }

    const km = D.width * D.resolution_m > 100000 ? 10 : 5;
    const len = (km * 1000) / D.resolution_m;
    const sy = D.height - 5;

    oc.fillStyle = 'rgba(255,255,255,.92)';
    oc.fillRect(2, sy - 7, len + 9, 10);
    oc.strokeStyle = C.ink;
    oc.lineWidth = 0.55;
    oc.beginPath();
    oc.moveTo(5, sy);
    oc.lineTo(5 + len, sy);
    oc.moveTo(5, sy - 1.6);
    oc.lineTo(5, sy + 1);
    oc.moveTo(5 + len, sy - 1.6);
    oc.lineTo(5 + len, sy + 1);
    oc.stroke();

    oc.fillStyle = C.ink;
    oc.font = '3.7px Arial';
    oc.fillText(`${km} km`, 5, sy - 2);

    oc.fillStyle = 'rgba(255,255,255,.93)';
    oc.fillRect(D.width - 12, 2, 10, 11);
    oc.fillStyle = C.ink;
    oc.font = 'bold 4px Arial';
    oc.fillText('↑ N', D.width - 10, 9);

    if (idx !== null) {
      const x = (idx % D.width) + 0.5;
      const y = Math.floor(idx / D.width) + 0.5;
      const h = Math.max(2.4, 6 * factor);
      oc.beginPath();
      oc.moveTo(x - h * 1.6, y);
      oc.lineTo(x + h * 1.6, y);
      oc.moveTo(x, y - h * 1.6);
      oc.lineTo(x, y + h * 1.6);
      oc.strokeStyle = C.ink;
      oc.lineWidth = 1.5 * factor;
      oc.stroke();
      oc.strokeStyle = 'white';
      oc.lineWidth = 0.8 * factor;
      oc.stroke();

      oc.strokeStyle = C.ink;
      oc.lineWidth = 1.8 * factor;
      oc.strokeRect(x - h, y - h, h * 2, h * 2);
      oc.strokeStyle = 'white';
      oc.lineWidth = 1 * factor;
      oc.strokeRect(x - h, y - h, h * 2, h * 2);
    }

    if (site && state.points) {
      oc.beginPath();
      oc.arc(site.x, site.y, r + 2.7 * factor, 0, Math.PI * 2);
      oc.lineWidth = 2.6 * factor;
      oc.strokeStyle = C.ink;
      oc.stroke();
      oc.lineWidth = 1.5 * factor;
      oc.strokeStyle = 'white';
      oc.stroke();
    }

    oc.restore();
  }

  function index(x, y) {
    return (
      Math.max(0, Math.min(D.height - 1, Math.floor(y))) * D.width +
      Math.max(0, Math.min(D.width - 1, Math.floor(x)))
    );
  }

  function target(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * D.width;
    const y = ((e.clientY - rect.top) / rect.height) * D.height;
    let p = null;
    let dist = 10; // hit radius in CSS pixels
    if (state.points) {
      for (const pt of D.points) {
        const d = Math.hypot(
          ((pt.x - x) * rect.width) / D.width,
          ((pt.y - y) * rect.height) / D.height
        );
        if (d < dist) {
          dist = d;
          p = pt;
        }
      }
    }
    return { i: p ? index(p.x, p.y) : index(x, y), p };
  }

  function move(e) {
    if (state.locked) return;
    const { i, p } = target(e);
    notify(i, p, false);
  }

  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('click', e => {
    const { i, p } = target(e);
    if (state.locked && idx === i) {
      state.locked = false;
      notify(i, p, false);
    } else {
      state.locked = true;
      notify(i, p, true);
    }
  });
  canvas.addEventListener('keydown', e => {
    let i = idx ?? Math.floor(D.height / 2) * D.width + Math.floor(D.width / 2);
    if (e.key === 'Escape') {
      state.locked = false;
      notify(null, null, false);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      state.locked = !state.locked;
      notify(i, site, state.locked);
      return;
    }
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -D.width, ArrowDown: D.width }[e.key];
    if (delta !== undefined) {
      e.preventDefault();
      state.locked = false;
      let x = i % D.width;
      let y = Math.floor(i / D.width);
      if (e.key === 'ArrowLeft') x--;
      if (e.key === 'ArrowRight') x++;
      if (e.key === 'ArrowUp') y--;
      if (e.key === 'ArrowDown') y++;
      notify(index(x, y), null, false);
    }
  });

  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe(wrap);
  paint();

  return {
    panel,
    paint,
    draw,
    set(i, p = null) {
      idx = i;
      site = p;
      draw();
      tip.hidden = i === null;
      if (i !== null) {
        tip.textContent = (p ? siteName(p) + ' · ' : '') + describe(a[i], s, D, i);
        const x = ((i % D.width) + 0.5) / D.width;
        const y = (Math.floor(i / D.width) + 0.5) / D.height;
        tip.style.left = x > 0.5 ? '8px' : 'auto';
        tip.style.right = x > 0.5 ? 'auto' : '8px';
        tip.style.top = y > 0.5 ? '8px' : 'auto';
        tip.style.bottom = y > 0.5 ? 'auto' : '8px';
      }
    },
    setBand(b) {
      highlight = b;
      paint();
    }
  };
}

function describe(v, s, D, i) {
  return valid(v)
    ? s.category
      ? s.labels[v - 1]
      : `${fmt(v, s.unit === 'NDVI' ? 3 : 1)} ${s.unit}`
    : D.water?.[i] === 1
      ? 'Water / excluded wetlands'
      : 'No usable observations';
}

function temperatureReadout(D, v, s, ys) {
  const card = el('div', 'cg-readout');
  const header = el('div', 'cg-readout-head');
  const title = el('strong', '', 'Explore a location');
  const status = el('span', 'cg-readout-status', 'Move over either map, or tap to select');
  const grid = el('div', 'cg-readout-grid');
  const values = [];

  header.append(title, status);
  for (const label of [ys[0], ys[1], 'Observed change']) {
    const c = el('div', 'cg-readout-value');
    c.append(el('span', '', label));
    const n = el('strong', '', '—');
    c.append(n);
    grid.append(c);
    values.push(n);
  }
  const detail = el('p', 'cg-note', '');
  card.append(header, grid, detail);

  function update(i, p, locked) {
    title.textContent =
      i === null ? 'Explore a location' : p ? siteName(p) : 'Selected map location';
    status.textContent = locked
      ? 'Selection locked · click again or press Escape'
      : 'Move over either map, or tap to select';
    values.forEach((n, j) => {
      const a = i === null ? null : [v.before[i], v.after[i], v.change[i]][j];
      n.textContent = valid(a) ? (j === 2 ? signed(a, 1) : fmt(a, 1)) + ' °C' : '—';
    });
    detail.textContent =
      i === null
        ? 'Values refer to the land surface of the same 120 m square in both periods.'
        : `${p ? `Inventory #${p.id} · ${p.status || 'Status unknown'} · ` : ''}${
            D.landcover && valid(D.landcover[i]) ? catLabels[D.landcover[i] - 1] + ' · ' : ''
          }${
            valid(D.distance[i])
              ? (D.distance[i] / 1000).toFixed(2) + ' km from nearest mapped site · '
              : ''
          }${
            valid(v.change[i])
              ? 'Same location, both periods.'
              : 'Not enough usable observations in both periods.'
          }`;
  }

  update(null, null, false);
  return { card, update };
}

function comparison(root, D, k) {
  const p = D.periods[k];
  if (!p) {
    note(root, 'These observations are not available yet.');
    return;
  }
  const v = paired(p);
  const s = scales[k];
  const ys = years(D, k);
  const state = { points: true, locked: false };
  const panels = [];

  const tools = controls();
  root.append(tools);
  toggle(tools, 'Show data center locations', true, x => {
    state.points = x;
    state.locked = false;
    inspect(null, null, false);
  });

  const reset = el('button', 'cg-btn', 'Clear selection');
  reset.type = 'button';
  reset.onclick = () => {
    state.locked = false;
    inspect(null, null, false);
  };
  tools.append(reset);

  const g = el('div', 'cg-map-grid');
  const readout = temperatureReadout(D, v, s, ys);

  function inspect(i, p, locked) {
    panels.forEach(panel => panel.set(i, p));
    readout.update(i, p, locked);
    reset.disabled = i === null;
  }

  for (const [year, arr] of [
    [ys[0], v.before],
    [ys[1], v.after]
  ]) {
    const panel = mapPanel(D, `Summer ${year}`, arr, s, state, inspect);
    panels.push(panel);
    g.append(panel.panel);
  }

  root.append(g, legend(s), readout.card);
  inspect(null, null, false);

  const count = v.before.filter(valid).length;
  const denominator = D.land_cells || D.width * D.height;
  note(
    root,
    `${count.toLocaleString('en-US')} grid locations have usable values in both periods (${(
      (100 * count) /
      denominator
    ).toFixed(1)}% of ${
      D.land_cells ? 'the land grid' : 'the full grid'
    }). Gray areas lack sufficient observations; they do not represent zero.`
  );
}

function locator(D) {
  if (!D.context?.state_rings) return null;
  const p = el('div', 'cg-locator');
  const s = svg('svg', {
    viewBox: '0 0 300 160',
    role: 'img',
    'aria-label': 'Virginia location of the study rectangle'
  });
  const x = v => 12 + (v + 83.75) * 31;
  const y = v => 148 - (v - 36.5) * 43;

  for (const ring of D.context.state_rings) {
    s.append(
      svg('path', {
        d: ring.map(([lon, lat], i) => `${i ? 'L' : 'M'}${x(lon)},${y(lat)}`).join(' ') + 'Z',
        fill: '#e5e9e5',
        stroke: '#9ba49e',
        'stroke-width': '.7'
      })
    );
  }

  const [w, so, e, n] = D.bbox;
  const X = x(w);
  const Y = y(n);
  s.append(
    svg('rect', {
      x: X,
      y: Y,
      width: Math.max(3, x(e) - X),
      height: Math.max(3, y(so) - Y),
      fill: '#006c4d',
      'fill-opacity': '.35',
      stroke: '#006c4d',
      'stroke-width': '1.5'
    }),
    svg('path', {
      d: `M${X},${Y} L${X - 18},${Math.max(10, Y - 12)} H${Math.max(15, X - 85)}`,
      fill: 'none',
      stroke: '#006c4d'
    }),
    svg(
      'text',
      { x: Math.max(15, X - 85), y: Math.max(8, Y - 16), fill: '#006c4d', 'font-size': '10' },
      'Study window'
    ),
    svg('text', { x: 126, y: 115, fill: '#69726c', 'font-size': '12' }, 'Virginia')
  );

  p.append(s, el('p', 'cg-note', 'Local study window · generalized boundaries for orientation only.'));
  return p;
}

function bandReadout(D) {
  const k = D.periods.anomaly ? 'anomaly' : 'lst';
  const rows = D.periods[k].stats;
  const ys = years(D, k);
  const box = el('div', 'cg-band-readout');
  const title = el('strong', '', 'Explore distance bands');
  const text = el('p', '', 'Hover over or select a distance band to see average temperatures.');
  box.append(title, text);

  subscribeBand(b => {
    const r = b === null ? null : rows[b - 1];
    title.textContent = r ? r.label + ' from the nearest mapped site' : 'Explore distance bands';
    text.textContent = r
      ? `${ys[0]}: ${fmt(r.before, 1)} °C  ·  ${ys[1]}: ${fmt(r.after, 1)} °C  ·  Change: ${signed(
          r.change,
          1
        )} °C  ·  ${r.n.toLocaleString()} paired cells`
      : 'Hover over or select a distance band to see average temperatures.';
  });

  return box;
}

function distanceLegend(ds) {
  const root = el('div', 'cg-legend');
  const entries = el('div', 'cg-band-buttons');
  const bs = [];

  ds.labels.forEach((label, i) => {
    const b = el('button', 'cg-band-btn');
    b.type = 'button';
    b.append(key(label, ds.colors[i]));
    b.onpointerenter = () => hoverBand(i + 1);
    b.onpointerleave = () => hoverBand(null);
    b.onfocus = () => hoverBand(i + 1);
    b.onblur = () => hoverBand(null);
    b.onclick = () => selectBand(i + 1);
    entries.append(b);
    bs.push(b);
  });

  const reset = el('button', 'cg-btn', 'All distances');
  reset.type = 'button';
  reset.onclick = clearBand;
  entries.append(reset);

  root.append(entries, key('Mapped data center site', '#ffffff', true));
  subscribeBand((b, locked) =>
    bs.forEach((e, i) => {
      e.classList.toggle('is-active', b === i + 1);
      e.setAttribute('aria-pressed', String(locked === i + 1));
    })
  );
  return root;
}

export async function renderContext(sectionRoot) {
  const D = await load();
  const root = rootOf(sectionRoot);
  const top = el('div', 'cg-context-top');
  const loc = locator(D);
  const text = el('div');

  text.append(
    el('p', 'cg-kicker', 'From statewide expansion to local environmental conditions'),
    el('h3', '', 'Ashburn-Sterling and surrounding area'),
    el(
      'p',
      '',
      `${D.points.length.toLocaleString()} mapped site records within a ${(
        (D.width * D.height * D.resolution_m ** 2) /
        1e6
      ).toFixed(
        0
      )} km² study area (including water and land across the Potomac River). This is a local case study, not the entire state.`
    ),
    el(
      'p',
      'cg-note',
      'Map 3 uses a separate statewide project list. The local 2024 inventory includes existing or permitted sites, not confirmed historical operating facilities.'
    )
  );

  if (loc) top.append(loc);
  top.append(text);
  root.append(top);

  const tools = controls();
  const body = el('div', 'cg-map-grid');
  const info = el('p', 'cg-inspection', 'Move over the maps to inspect a location, or tap to lock it.');
  const state = { points: true, locked: false };
  const maps = [];

  toggle(tools, 'Show data center locations', true, x => {
    state.points = x;
    state.locked = false;
    inspect(null, null, false);
  });

  const reset = el('button', 'cg-btn', 'Clear selection');
  reset.type = 'button';
  reset.onclick = () => {
    state.locked = false;
    inspect(null, null, false);
  };
  tools.append(reset);
  root.append(tools, body);

  const lc = D.landcover;
  const ds = categorical(distColors, distLabels);
  const cs = categorical(catColors, catLabels);

  function inspect(i, p, locked) {
    maps.forEach(m => m.set(i, p));
    reset.disabled = i === null;
    info.textContent =
      i === null
        ? 'Move over the maps to inspect a location, or tap to lock it.'
        : `${p ? siteName(p) + ' · ' : ''}Distance: ${
            valid(D.distance[i]) ? (D.distance[i] / 1000).toFixed(2) + ' km' : '—'
          }${lc ? ' · ' + describe(lc[i], cs, D, i) : ''}${locked ? ' · Selection locked' : ''}`;
  }

  const a = mapPanel(D, 'Distance to the nearest mapped site', D.distance.map(band), ds, state, inspect, {
    water: false,
    distance: true
  });
  a.panel.append(distanceLegend(ds));
  maps.push(a);
  body.append(a.panel);
  subscribeBand(b => a.setBand(b));

  if (lc) {
    const b = mapPanel(
      D,
      D.preview ? 'Land cover · ESA WorldCover 2021' : 'Land cover · NLCD 2024',
      lc,
      cs,
      state,
      inspect,
      { water: false }
    );
    b.panel.append(legend(cs, false));
    maps.push(b);
    body.append(b.panel);
  } else if (D.reference) {
    const s = categorical(['#e7e7e2', '#24664d'], ['Other cells', 'Rural reference']);
    const b = mapPanel(
      D,
      'Stable rural reference',
      D.reference.map(x => (valid(x) ? x + 1 : null)),
      s,
      state,
      inspect,
      { water: false }
    );
    b.panel.append(legend(s, false));
    maps.push(b);
    body.append(b.panel);
  }

  root.append(info, bandReadout(D));
  inspect(null, null, false);
  note(
    root,
    'Select a distance category to highlight the corresponding area and the same row in the final temperature chart. Land cover shows the dominant surface type within each square, not how much of the square is covered by that type.'
  );
}

export async function renderHeat(sectionRoot) {
  const D = await load();
  const root = rootOf(sectionRoot);
  const metric = D.periods.anomaly ? 'anomaly' : 'lst';

  note(
    root,
    metric === 'anomaly'
      ? 'The maps show how much warmer or cooler each location was than nearby rural reference areas during the same satellite observations. A value of +3 °C means 3 °C warmer than that reference.'
      : 'These maps show the temperature of roofs, roads, soil and vegetation seen by the satellite, not the temperature of the air people breathe.'
  );
  comparison(root, D, metric);
  note(
    root,
    metric === 'anomaly'
      ? 'Comparing with rural areas helps reduce the influence of regional weather, but does not isolate heat released by data centers.'
      : 'Weather and the dates of satellite observations differ between the two summers. The values have not been adjusted against a rural reference; warming cannot be attributed to data centers alone.'
  );
}

function dumbbell(rows, title, k, ys) {
  const box = el('div', 'cg-dumbbell cg-thermal-dumbbell');
  const unit = '°C';
  box.append(el('h3', '', title));

  const keyrow = el('div', 'cg-legend-items');
  keyrow.append(key(ys[0], C.green, true), key(ys[1], C.after, true));
  box.append(keyrow);

  const vals = rows.flatMap(r => [r.before, r.after]).filter(valid);
  if (!vals.length) {
    note(box, 'No valid paired cells.');
    return box;
  }

  const rawlo = Math.min(...vals);
  const rawhi = Math.max(...vals);
  const step = rawhi - rawlo > 12 ? 5 : 2;
  const lo = Math.floor((rawlo - 0.5) / step) * step;
  const hi = Math.ceil((rawhi + 0.5) / step) * step;

  const X = x => 115 + ((x - lo) / (hi - lo)) * 420;
  const S = svg('svg', {
    viewBox: '0 0 680 268',
    role: 'group',
    'aria-label': title + ' by distance band'
  });
  const marks = [];

  for (let v = lo; v <= hi; v += step) {
    const x = X(v);
    S.append(
      svg('line', { x1: x, x2: x, y1: 30, y2: 222, stroke: '#dededb' }),
      svg('text', { x, y: 242, 'text-anchor': 'middle', 'font-size': 12, fill: C.ink }, v + '°')
    );
  }

  S.append(
    svg('text', { x: 325, y: 262, 'text-anchor': 'middle', 'font-size': 12 }, unit),
    svg('text', { x: 665, y: 19, 'text-anchor': 'end', 'font-size': 12 }, 'Change')
  );

  rows.forEach((r, i) => {
    const y = 49 + i * 39;
    const g = svg('g', {
      class: 'cg-dumbbell-row',
      tabindex: 0,
      role: 'button',
      'aria-pressed': 'false',
      'aria-label': `${r.label}: ${fmt(r.before, 1)} to ${fmt(r.after, 1)} °C, ${
        r.n
      } paired cells. Select distance band.`
    });
    g.append(
      svg('rect', {
        class: 'cg-row-bg',
        x: 0,
        y: y - 18,
        width: 680,
        height: 36,
        rx: 4,
        fill: 'transparent'
      }),
      svg('text', { x: 103, y: y + 4, 'text-anchor': 'end', 'font-size': 12 }, r.label)
    );

    if (valid(r.before) && valid(r.after)) {
      const a = X(r.before);
      const b = X(r.after);
      g.append(
        svg('line', { x1: a, x2: b, y1: y, y2: y, stroke: '#9ba6a1', 'stroke-width': 3 }),
        svg('circle', { cx: a, cy: y, r: 6, fill: C.green, stroke: 'white', 'stroke-width': 1 }),
        svg('circle', { cx: b, cy: y, r: 6, fill: C.after, stroke: 'white', 'stroke-width': 1 }),
        svg(
          'text',
          {
            x: 665,
            y: y + 4,
            'text-anchor': 'end',
            'font-size': 13,
            'font-weight': i === 0 ? 700 : 400
          },
          signed(r.change, 1) + '°C'
        )
      );
    }

    g.onpointerenter = () => hoverBand(i + 1);
    g.onpointerleave = () => hoverBand(null);
    g.onfocus = () => hoverBand(i + 1);
    g.onblur = () => hoverBand(null);
    g.onclick = () => selectBand(i + 1);
    g.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectBand(i + 1);
      }
    };
    g.append(
      svg('title', {}, `${r.label} · ${r.n.toLocaleString()} paired cells · ${fmt(r.before, 1)} → ${fmt(r.after, 1)} °C`)
    );
    marks.push(g);
    S.append(g);
  });

  const scroll = el('div', 'cg-dumbbell-scroll');
  scroll.append(S);
  box.append(scroll);

  subscribeBand((active, locked) =>
    marks.forEach((g, i) => {
      g.classList.toggle('is-active', active === i + 1);
      g.setAttribute('aria-pressed', String(locked === i + 1));
    })
  );

  return box;
}

function table(rows, k, ys) {
  const details = el('details', 'cg-table-details');
  const sum = el('summary', '', 'View values and paired cell counts');
  const wrap = el('div', 'cg-table-scroll');
  const t = el('table');
  const h = el('thead');
  const hr = el('tr');

  ['Distance', 'Paired cells', ys[0], ys[1], 'Change'].forEach(v => hr.append(el('th', '', v)));
  h.append(hr);
  t.append(h);

  const b = el('tbody');
  rows.forEach(r => {
    const tr = el('tr');
    [r.label, r.n.toLocaleString(), fmt(r.before, 3), fmt(r.after, 3), signed(r.change, 3)].forEach(
      v => tr.append(el('td', '', v))
    );
    b.append(tr);
  });

  t.append(b);
  wrap.append(t);
  details.append(sum, wrap);
  return details;
}

export async function renderProximity(sectionRoot) {
  const D = await load();
  const root = rootOf(sectionRoot);
  const k = D.periods.anomaly ? 'anomaly' : 'lst';
  const rows = D.periods[k].stats;
  const ys = years(D, k);

  const chart = dumbbell(
    rows,
    k === 'lst' ? 'Surface temperature by distance' : 'Temperature relative to rural areas by distance',
    k,
    ys
  );
  chart.append(table(rows, k, ys));
  root.append(chart, bandReadout(D));

  const reset = el('button', 'cg-btn', 'Clear distance selection');
  reset.type = 'button';
  reset.onclick = clearBand;
  root.append(reset);

  note(
    root,
    'Hover or select a row to highlight its distance band in the first local map. Each row compares the average of the same locations in both periods. The groups cover different distance ranges. Locations at least 5 km away are not a matched industrial control. Nearby squares are not independent measurements.'
  );

  const near = rows[0];
  const far = rows.at(-1);
  const diff = near.change - far.change;
  if (valid(near.change) && valid(far.change)) {
    takeaway(
      sectionRoot,
      `${signed(diff, 2)} °C`,
      'Additional near–far warming',
      `The change within 500 m minus the change at least 5 km away was ${signed(diff, 2)} °C${
        D.preview ? ' in the 2014–2024 comparison' : ''
      }. Other factors, including urban development and weather, may explain part of this difference. This does not show how much heat the data centers caused.`
    );
  }
}

function timeline(rows, title, unit) {
  const box = el('div', 'cg-dumbbell');
  box.append(el('h3', '', title));

  const v = rows.flatMap(r => [r.near, r.far]).filter(valid);
  if (!v.length) {
    note(box, 'No common valid support across all summers.');
    return box;
  }

  let lo = Math.min(...v);
  let hi = Math.max(...v);
  const pad = (hi - lo || 1) * 0.15;
  lo -= pad;
  hi += pad;

  const X = y => 53 + (y - 2014) * 32;
  const Y = val => 22 + ((hi - val) / (hi - lo)) * 165;
  const S = svg('svg', { viewBox: '0 0 410 230', role: 'img', 'aria-label': title });

  for (let i = 0; i < 5; i++) {
    const a = lo + ((hi - lo) * i) / 4;
    S.append(
      svg('line', { x1: 53, x2: 373, y1: Y(a), y2: Y(a), stroke: '#ddd' }),
      svg('text', { x: 46, y: Y(a) + 4, 'text-anchor': 'end', 'font-size': 11 }, fmt(a, unit === 'NDVI' ? 2 : 1))
    );
  }

  for (const r of rows) {
    S.append(svg('text', { x: X(r.year), y: 208, 'text-anchor': 'middle', 'font-size': 9 }, r.year));
  }

  for (const [k, c] of [
    ['near', C.after],
    ['far', C.green]
  ]) {
    let prev;
    for (const r of rows) {
      if (!valid(r[k])) {
        prev = null;
        continue;
      }
      if (prev && r.year === prev.year + 1) {
        S.append(
          svg('line', {
            x1: X(prev.year),
            x2: X(r.year),
            y1: Y(prev[k]),
            y2: Y(r[k]),
            stroke: c,
            'stroke-width': 2
          })
        );
      }
      const dot = svg('circle', { cx: X(r.year), cy: Y(r[k]), r: 3.5, fill: c });
      dot.append(svg('title', {}, `${r.year}: ${fmt(r[k], 3)} ${unit} · ${r['n_' + k]} cells`));
      S.append(dot);
      prev = r;
    }
  }

  box.append(S);
  const l = el('div', 'cg-legend-items');
  l.append(key('Within 500 m', C.after, true), key('≥5 km', C.green, true));
  box.append(l);
  return box;
}

export async function renderAnnual(sectionRoot) {
  const D = await load();
  const root = rootOf(sectionRoot);
  if (D.preview) {
    sectionRoot.querySelector('.cg-local').hidden = true;
    return;
  }
  const g = el('div', 'cg-chart-grid');
  g.className = 'cg-annual-single';
  g.append(timeline(D.series.anomaly || [], 'Rural-relative thermal anomaly', '°C'));
  root.append(g);
  note(
    root,
    'Annual series use common valid support across all 11 summers, with no interpolation. Hover points for sample counts.'
  );
}

export async function renderMethods(sectionRoot) {
  const D = await load();
  const root = rootOf(sectionRoot);
  const t = el('table');
  const h = el('tr');

  ['Summer', 'Scenes', 'LST valid cells', 'Anomaly valid cells'].forEach(v => h.append(el('th', '', v)));
  t.append(h);

  const den = D.land_cells || D.width * D.height;
  for (const [y, a] of Object.entries(D.audit)) {
    const tr = el('tr');
    [
      y,
      a.scenes.length,
      ...['lst', 'anomaly'].map(k =>
        valid(a.valid_cells[k])
          ? `${a.valid_cells[k].toLocaleString()} (${((a.valid_cells[k] / den) * 100).toFixed(1)}%)`
          : '—'
      )
    ].forEach(v => tr.append(el('td', '', v)));
    t.append(tr);
  }

  const wrap = el('div', 'cg-table-scroll');
  wrap.append(t);
  root.append(wrap);

  note(
    root,
    D.preview
      ? 'Preview uses at least three reported valid dates in each summer. The supplied aggregate files do not contain the raw QA bands; strict per-acquisition filtering and normalization have not yet been executed. Denominator: supplied land mask.'
      : 'Strict analysis: denominator is the full grid, including excluded cells. Check per-scene and daily rural-reference support in the manifest.'
  );

  const details = el('details', 'cg-table-details');
  const pre = el(
    'pre',
    'cg-manifest',
    JSON.stringify({ parameters: D.parameters, reference_cells: D.reference_cells, audit: D.audit }, null, 2)
  );
  details.append(el('summary', '', 'Scene identifiers, quality parameters and coverage'), pre);
  root.append(details);

  note(
    root,
    'Limitations: spatial association is not causation. The inventory includes permitted sites and is not a historical operating census. Matched industrial controls and campus-power matching are not included.'
  );
}