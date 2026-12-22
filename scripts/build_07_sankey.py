from __future__ import annotations

import argparse
import json
from pathlib import Path
import pandas as pd

DEFAULT_LBNL_2023 = {
    "dc_total_twh": 176.0,
    "dc_share_of_us": 0.044,
    "components": {
        "AI Specialized Servers": ("ai", 42.0),
        "Conventional Servers": ("conv", 58.0),
        "Storage & Network": ("net", 23.2),
        "Infrastructure (Cooling & PUE)": ("infra", 52.8),
    },
    "facility_splits": {
        "AI Specialized Servers": (40.0, 2.0),
        "Conventional Servers": (40.0, 18.0),
        "Storage & Network": (18.0, 5.2),
        "Infrastructure (Cooling & PUE)": (41.0, 11.8),
    },
}


def load_ember_us_2023(ember_csv: Path) -> tuple[float, float]:
    df = pd.read_csv(ember_csv)
    sub = df[(df["Area"] == "United States") & (df["Year"] == 2023)]
    clean = float(sub.loc[sub["Electricity source"] == "Clean", "Generation (TWh)"].iloc[0])
    fossil = float(sub.loc[sub["Electricity source"] == "Fossil", "Generation (TWh)"].iloc[0])
    total = clean + fossil
    return clean / total, fossil / total


def build_sankey_csv(
    ember_csv: Path,
    output_csv: Path,
    lbnl_json: Path | None = None,
    use_ember_shares: bool = False,
) -> None:
    cfg = dict(DEFAULT_LBNL_2023)
    if lbnl_json and lbnl_json.exists():
        cfg.update(json.loads(lbnl_json.read_text(encoding="utf-8")))

    dc_total = float(cfg["dc_total_twh"])
    dc_share = float(cfg["dc_share_of_us"])
    grid_total = dc_total / dc_share

    if use_ember_shares:
        clean_share, fossil_share = load_ember_us_2023(ember_csv)
    else:
        clean_share, fossil_share = 0.407, 0.593

    clean_grid = round(grid_total * clean_share, 2)
    fossil_grid = round(grid_total * fossil_share, 2)

    clean_dc = round(dc_total * clean_share, 2)
    fossil_dc = round(dc_total * fossil_share, 2)
    clean_other = round(clean_grid - clean_dc, 2)
    fossil_other = round(fossil_grid - fossil_dc, 2)

    clean_src = "Clean Power (Renewables + Nuclear)"
    fossil_src = "Fossil & Other"
    dc_node = "Data Center Electricity"
    other_node = "Other US Electricity Uses"

    rows = [
        {"stage": "1_mix", "source": "US Electricity 2023", "target": clean_src, "value": clean_grid, "pct_of_stage": round(clean_share * 100, 1), "type": "clean"},
        {"stage": "1_mix", "source": "US Electricity 2023", "target": fossil_src, "value": fossil_grid, "pct_of_stage": round(fossil_share * 100, 1), "type": "fossil"},
        {"stage": "2_sector", "source": clean_src, "target": dc_node, "value": clean_dc, "pct_of_stage": round(dc_share * 100, 1), "type": "clean"},
        {"stage": "2_sector", "source": clean_src, "target": other_node, "value": clean_other, "pct_of_stage": round((1 - dc_share) * 100, 1), "type": "other"},
        {"stage": "2_sector", "source": fossil_src, "target": dc_node, "value": fossil_dc, "pct_of_stage": round(dc_share * 100, 1), "type": "fossil"},
        {"stage": "2_sector", "source": fossil_src, "target": other_node, "value": fossil_other, "pct_of_stage": round((1 - dc_share) * 100, 1), "type": "other"},
    ]

    for comp, (ctype, val) in cfg["components"].items():
        rows.append({
            "stage": "3_component",
            "source": dc_node,
            "target": comp,
            "value": round(float(val), 2),
            "pct_of_stage": round((float(val) / dc_total) * 100, 1),
            "type": ctype,
        })
        hc_val, ie_val = cfg["facility_splits"][comp]
        rows.append({
            "stage": "4_facility",
            "source": comp,
            "target": "Hyperscale & Colocation",
            "value": round(float(hc_val), 2),
            "pct_of_stage": round((float(hc_val) / dc_total) * 100, 1),
            "type": ctype,
        })
        rows.append({
            "stage": "4_facility",
            "source": comp,
            "target": "Internal & Enterprise",
            "value": round(float(ie_val), 2),
            "pct_of_stage": round((float(ie_val) / dc_total) * 100, 1),
            "type": ctype,
        })

    out = pd.DataFrame(rows)
    output_csv.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(output_csv, index=False)
    print(f"Saved {output_csv} ({len(out)} rows)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 07_sankey_us_2023_lbnl_ember.csv")
    parser.add_argument("--ember", type=Path, default=Path("release_generation_yearly_global.csv"))
    parser.add_argument("--lbnl-json", type=Path, default=None)
    parser.add_argument("--use-ember-shares", action="store_true")
    parser.add_argument("--output", type=Path, default=Path("data/07_sankey_us_2023_lbnl_ember.csv"))
    args = parser.parse_args()
    build_sankey_csv(args.ember, args.output, args.lbnl_json, args.use_ember_shares)


if __name__ == "__main__":
    main()