from __future__ import annotations

import argparse
from pathlib import Path
import pandas as pd

MEMBERS = {
    "United States": "United States",
    "China": "China",
    "Europe": "Europe",
    "Rest of Asia Pacific": "Asia Pacific excluding China",
    "Rest of the world": (
        "Rest of North America; Central and South America; "
        "Middle East; Africa; other regions not itemised by the IEA"
    ),
}

AREA_ORDER = {
    "United States": 1,
    "China": 2,
    "Europe": 3,
    "Rest of Asia Pacific": 4,
    "Rest of the world": 5,
}


def extract_2024_2030_base(xlsx_path: Path) -> pd.DataFrame:
    df = pd.read_excel(xlsx_path, sheet_name="Regional Data")
    mask = df.iloc[:, 1].astype(str).str.strip() == "Total electricity consumption (TWh)"
    if not mask.any():
        raise ValueError("Could not find 'Total electricity consumption (TWh)' in Regional Data.")

    start_idx = int(df.index[mask][0]) + 1
    values: dict[str, tuple[float, float]] = {}
    for idx in range(start_idx, len(df)):
        label = df.iloc[idx, 1]
        if pd.isna(label):
            break
        region = str(label).strip()
        v_2024 = pd.to_numeric(df.iloc[idx, 4], errors="coerce")
        v_2030 = pd.to_numeric(df.iloc[idx, 6], errors="coerce")
        if pd.notna(v_2024) and pd.notna(v_2030):
            values[region] = (float(v_2024), float(v_2030))

    required = ["World", "United States", "China", "Europe", "Asia Pacific"]
    missing = [k for k in required if k not in values]
    if missing:
        raise ValueError(f"Missing regions in IEA sheet: {missing}")

    apac_2024 = values["Asia Pacific"][0] - values["China"][0]
    apac_2030 = values["Asia Pacific"][1] - values["China"][1]

    row_2024 = values["World"][0] - (
        values["United States"][0] + values["China"][0] + values["Europe"][0] + apac_2024
    )
    row_2030 = values["World"][1] - (
        values["United States"][1] + values["China"][1] + values["Europe"][1] + apac_2030
    )

    records = [
        ("United States", values["United States"][0], values["United States"][1]),
        ("China", values["China"][0], values["China"][1]),
        ("Europe", values["Europe"][0], values["Europe"][1]),
        ("Rest of Asia Pacific", apac_2024, apac_2030),
        ("Rest of the world", row_2024, row_2030),
    ]

    out = pd.DataFrame(records, columns=["area", "twh_2024", "twh_2030_base"])
    out["members"] = out["area"].map(MEMBERS)
    out["increase_twh"] = out["twh_2030_base"] - out["twh_2024"]
    out["increase_pct"] = out["increase_twh"] / out["twh_2024"] * 100.0
    total_increase = float(out["increase_twh"].sum())
    out["share_of_total_increase_pct"] = out["increase_twh"] / total_increase * 100.0
    out["area_order"] = out["area"].map(AREA_ORDER)

    # Match bar.js default ordering (by 2030 Base Case descending, tie-break by area_order)
    out = out.sort_values(["twh_2030_base", "area_order"], ascending=[False, True]).reset_index(drop=True)
    out["order"] = out.index + 1

    return out[
        [
            "area",
            "members",
            "twh_2024",
            "twh_2030_base",
            "increase_twh",
            "increase_pct",
            "share_of_total_increase_pct",
            "area_order",
            "order",
        ]
    ]


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 02_bar_dc_electricity_increase_2030.csv")
    parser.add_argument("--input", type=Path, default=Path("Data_annex_Energy_and_AI.xlsx"))
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/02_bar_dc_electricity_increase_2030.csv"),
    )
    args = parser.parse_args()

    out = extract_2024_2030_base(args.input)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(args.output, index=False)
    print(f"Saved {args.output} ({len(out)} rows, total_2030={out['twh_2030_base'].sum():.0f} TWh)")


if __name__ == "__main__":
    main()