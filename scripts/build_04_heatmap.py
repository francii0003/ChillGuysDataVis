from __future__ import annotations

import argparse
from pathlib import Path
import pandas as pd

MACRO_ORDER = {
    "United States": 1,
    "China": 2,
    "Europe": 3,
    "Rest of Asia Pacific": 4,
    "Rest of the world": 5,
}


def map_macroarea(row: pd.Series) -> str:
    area = str(row["Area"]).strip()
    if area == "United States":
        return "United States"
    if area == "China":
        return "China"
    continent = str(row.get("Continent", "")).strip()
    if continent == "Europe":
        return "Europe"
    if continent == "Asia":
        return "Rest of Asia Pacific"
    return "Rest of the world"


def build_heatmap_csv(input_csv: Path, output_csv: Path) -> None:
    df = pd.read_csv(input_csv)

    sub = df[
        (df["Area type"] == "Country or economy")
        & (df["Electricity source"] == "Total generation")
        & (df["Year"].between(2015, 2025))
    ].copy()

    sub["country"] = sub["Area"].astype(str).str.strip()
    sub["macroarea"] = sub.apply(map_macroarea, axis=1)
    sub["year"] = pd.to_numeric(sub["Year"], errors="coerce").astype("Int64")
    sub["generation_twh"] = pd.to_numeric(sub["Generation (TWh)"], errors="coerce")
    sub["intensity_gco2_kwh"] = pd.to_numeric(sub["Emissions intensity (gCO2e/kWh)"], errors="coerce")

    sub = sub.dropna(subset=["country", "year", "intensity_gco2_kwh"]).copy()
    sub["year"] = sub["year"].astype(int)
    sub["order"] = sub["macroarea"].map(MACRO_ORDER).fillna(99).astype(int)

    # Sort countries alphabetically inside each macroarea (matches existing 04 CSV)
    country_order = {
        name: i + 1 for i, name in enumerate(sorted(sub["country"].unique()))
    }
    sub["_c_order"] = sub["country"].map(country_order)

    out = (
        sub.sort_values(["order", "_c_order", "year"])[
            ["country", "macroarea", "year", "generation_twh", "intensity_gco2_kwh", "order"]
        ]
        .reset_index(drop=True)
    )
    out["generation_twh"] = out["generation_twh"].round(2)
    out["intensity_gco2_kwh"] = out["intensity_gco2_kwh"].round(3)

    output_csv.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(output_csv, index=False)
    print(f"Saved {output_csv} ({len(out)} rows, {out['country'].nunique()} countries)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 04_heatmap_grid_intensity.csv from Ember data")
    parser.add_argument(
        "--input",
        type=Path,
        default=Path("release_generation_yearly_global.csv"),
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/04_heatmap_grid_intensity.csv"),
    )
    args = parser.parse_args()
    build_heatmap_csv(args.input, args.output)


if __name__ == "__main__":
    main()