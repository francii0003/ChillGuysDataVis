from __future__ import annotations

import argparse
import json
from pathlib import Path
import pandas as pd

LITERS_PER_GALLON_US = 3.785411784

DEFAULT_LBNL_WATER_2023 = {
    "twh_2023": 176.0,
    "direct_billion_liters": 66.0,
    "indirect_liters_per_kwh": 4.52,
    "hyperscale_colocation_share_pct": 84.0,
}


def build_water_us_csv(output_csv: Path, lbnl_json: Path | None = None) -> None:
    cfg = dict(DEFAULT_LBNL_WATER_2023)
    if lbnl_json and lbnl_json.exists():
        cfg.update(json.loads(lbnl_json.read_text(encoding="utf-8")))

    twh = float(cfg["twh_2023"])
    direct_l = float(cfg["direct_billion_liters"])
    indirect_intensity = float(cfg["indirect_liters_per_kwh"])
    hyp_share = float(cfg["hyperscale_colocation_share_pct"])

    indirect_l = round(twh * indirect_intensity, 1)
    total_l = direct_l + indirect_l
    direct_intensity = round(direct_l / twh, 2)

    rows = [
        {
            "component": "Direct (on site)",
            "billion_liters": direct_l,
            "billion_gallons_est": round(direct_l * 1e9 / LITERS_PER_GALLON_US / 1e9, 1),
            "twh_2023": int(twh) if twh.is_integer() else twh,
            "liters_per_kwh": direct_intensity,
            "share_of_total_pct": round((direct_l / total_l) * 100, 1),
            "hyperscale_colocation_share_pct": hyp_share,
        },
        {
            "component": "Indirect (electricity)",
            "billion_liters": indirect_l,
            "billion_gallons_est": round(indirect_l * 1e9 / LITERS_PER_GALLON_US / 1e9, 1),
            "twh_2023": int(twh) if twh.is_integer() else twh,
            "liters_per_kwh": indirect_intensity,
            "share_of_total_pct": round((indirect_l / total_l) * 100, 1),
            "hyperscale_colocation_share_pct": "",
        },
    ]

    out = pd.DataFrame(rows)
    output_csv.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(output_csv, index=False)
    print(f"Saved {output_csv} (total={total_l:.1f}B L)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 08_bar_water_direct_vs_indirect_2023.csv")
    parser.add_argument("--lbnl-json", type=Path, default=None)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/08_bar_water_direct_vs_indirect_2023.csv"),
    )
    args = parser.parse_args()
    build_water_us_csv(args.output, args.lbnl_json)


if __name__ == "__main__":
    main()