from __future__ import annotations

import argparse
from pathlib import Path
import pandas as pd

CATEGORY_SOURCES = {
    "Fossil": ["Coal", "Gas", "Other fossil"],
    "Renewables": ["Solar", "Wind", "Hydro", "Bioenergy", "Other renewables"],
    "Nuclear": ["Nuclear"],
}

CATEGORY_ORDER = {
    "Fossil": 1,
    "Renewables": 2,
    "Nuclear": 3,
}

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


def build_stacked_csv(input_csv: Path, output_csv: Path, year: int = 2025) -> None:
    df = pd.read_csv(input_csv)

    sub = df[
        (df["Area type"] == "Country or economy")
        & (df["Year"] == year)
    ].copy()

    sub["Area"] = sub["Area"].astype(str).str.strip()
    sub["macroarea"] = sub.apply(map_macroarea, axis=1)

    records = []
    countries = sorted(sub["Area"].unique())

    for country in countries:
        c_df = sub[sub["Area"] == country]
        macro = c_df["macroarea"].iloc[0]
        order = MACRO_ORDER.get(macro, 99)

        cat_totals: dict[str, float] = {}
        cat_meta: dict[str, tuple[int, int]] = {}

        for cat, sources in CATEGORY_SOURCES.items():
            s_df = c_df[c_df["Electricity source"].isin(sources)]
            reported_vals = pd.to_numeric(s_df["Generation (TWh)"], errors="coerce").dropna()
            n_expected = len(sources)
            n_reported = int(reported_vals.shape[0])
            gen_twh = float(reported_vals.sum()) if n_reported > 0 else 0.0
            cat_totals[cat] = gen_twh
            cat_meta[cat] = (n_reported, n_expected)

        total_gen = sum(cat_totals.values())

        for cat in ("Fossil", "Renewables", "Nuclear"):
            gen_twh = cat_totals[cat]
            n_reported, n_expected = cat_meta[cat]
            share_pct = (gen_twh / total_gen * 100.0) if total_gen > 0 else 0.0
            status = "reported" if n_reported == n_expected else "partial_source_coverage"

            records.append(
                {
                    "country": country,
                    "macroarea": macro,
                    "order": order,
                    "year": year,
                    "category": cat,
                    "generation_twh": round(gen_twh, 3),
                    "n_reported": n_reported,
                    "n_expected": n_expected,
                    "share_pct": round(share_pct, 3),
                    "category_order": CATEGORY_ORDER[cat],
                    "group": cat,
                    "source_status": status,
                }
            )

    out = pd.DataFrame(records).sort_values(["country", "category_order"]).reset_index(drop=True)
    output_csv.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(output_csv, index=False)
    print(f"Saved {output_csv} ({len(out)} rows, {out['country'].nunique()} countries)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 05_stacked_generation_mix.csv from Ember data")
    parser.add_argument("--input", type=Path, default=Path("release_generation_yearly_global.csv"))
    parser.add_argument("--output", type=Path, default=Path("data/05_stacked_generation_mix.csv"))
    parser.add_argument("--year", type=int, default=2025)
    args = parser.parse_args()
    build_stacked_csv(args.input, args.output, year=args.year)


if __name__ == "__main__":
    main()