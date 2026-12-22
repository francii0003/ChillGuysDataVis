# 🌍 The Hidden Cost of Artificial Intelligence
### Energy, Water and Land Behind Every Prompt

**Data Visualization project** · University of Genoa  
👥 Team **Chill Guys**: Francesco Frattini, Mattia Di Luca, Mohamad Jaffal

🌐 **Live site:** [https://francii0003.github.io/ChillGuysDataVis/](https://francii0003.github.io/ChillGuysDataVis/)

---

## 🎯 Project Goal

Every answer from an AI model drinks water, draws electricity, and takes up physical land.  
This interactive scrollytelling website follows that hidden footprint from **global power grids** down to a **single prompt**, then onto the **ground and the communities** that live with its consequences.

Rather than treating AI as an abstract "cloud", the project makes its material infrastructure visible, comparable, and grounded in public data, highlighting both what we know and where disclosures are still missing.

---

## ❓ Guiding Questions

Before diving into the charts, the story is structured around five core questions:

1. **⚡ Demand & 2030 Scenarios:** How fast is data center electricity demand growing, and what do scenarios project for 2030?
2. **🏢 Concentration & Ownership:** Where are AI data centers concentrated, and which countries host them compared with those that benefit from them?
3. **🧠 Frontier Training Emissions:** How much do training runs of frontier models emit, and how is this changing over time?
4. **💧 Water per Prompt:** How much water does a single AI prompt use, and why do estimates differ so widely?
5. **🌡️ Local Pressure & Energy Mix:** Which regions are most exposed in terms of local water and energy pressure, and how do energy mixes differ across countries?

---

## 📖 The Five-Act Story

The site is a single scrolling narrative divided into five acts:

- **Act I — The Engine:** Global data center electricity demand (2024 vs. 2030 Base Case), who owns and uses frontier AI sites, and the water footprint behind US power generation.
- **Act II — From Training Runs to a Single Prompt:** Training compute and emissions of frontier models, followed by per-prompt energy, carbon, and water benchmarks across 2024–2025 models (including a 200 mL glass breakdown for OpenAI `o3-pro`).
- **Act III — It Depends:** Why the same prompt has a wildly different footprint depending on the power grid, weather, location, and season (global CO₂/water maps and hourly US city seasonality).
- **Act IV — On the Ground (Virginia Case Study):** Cleanview's 932 tracked projects in Virginia paired with Landsat 8 summer surface temperature and land-cover comparisons (2014–2024).
- **Act V — Who Pays the Price?:** Thirteen documented territorial and community cases illustrating how land, water, and local trade-offs are distributed.

---

## 🚀 Run It Locally

The site is completely static (**HTML, CSS, JavaScript, D3.js 7.9, topojson-client**). Because ES modules and CSV files are loaded via `fetch`, it must be served over HTTP:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

☁️ **Deployment:** GitHub Pages, directly from the repository root. No build step required.

---

## 🛠️ Methodology & Pipeline

- **Reproducible scripts:** Raw PDFs and CSV tables are filtered and transformed by dedicated Python scripts in `scripts/` into clean, chart-ready slices in `data/`.
- **Human-led iterative build:** Developed by the team with support from AI tools for data exploration, early architecture, chart prototyping, and final scrollytelling refactoring.

---

## 📁 Folder Structure

| Path | Content |
|---|---|
| `index.html` | The whole story: header, hero, guiding questions, five acts, methodology, footer |
| `charts/` | One ES module per figure. Each exports `section` (HTML) and `render` (D3 code) |
| `charts/local-spatial.js` | Shared code for the Virginia satellite maps (Maps 4–7) |
| `js/story.js` | Loads figures in story order, renders them on approach, manages scrollytelling & progress bar |
| `css/style.css`, `css/story.css` | Figure styles, page theme, and responsive layout |
| `data/` | One clean CSV per figure (`01_…` to `15_…`, `M1_…`, `M8_…`, `M9_…`) |
| `scripts/` | One Python script per figure (`build_01_…` to `build_15_…`, `build_M1_…`, `build_M8_…`, `build_M9_…`) |
| `data/detail/` | Extra tables used by interactive chart views |
| `data/local-spatial/` | Compact JSON and CSV files for the Virginia land and temperature analysis |
| `comparison.html`, `time-distribution.html`, `spatial.html` | Legacy pages, now redirecting to `index.html` |

---

## 📚 Data Sources

- **⚡ Energy & Grids:** IEA *Energy and AI* · Ember *Yearly Electricity Data* · LBNL *2024 US Data Center Energy Usage Report*
- **🤖 Models & Prompts:** Epoch AI (*Frontier Data Centers*, *AI Models*) · Stanford *AI Index 2026* · Jegham et al. (2025) *How Hungry is AI?* · Elsworth et al. (2025) Google
- **💧 Water:** Li et al. (2023) *Making AI Less "Thirsty"* · OSF *Water Sustainability Dataset* (2019–2023)
- **🗺️ Land & Territory:** Cleanview (*Virginia Data Centers*) · USGS *Landsat 8 C2 L2* · ESA *WorldCover* · *Annual NLCD* · case reports cited in Act V

Full links, formulas, and cleaning decisions are documented in the **Methodology** section of the live site.