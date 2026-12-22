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


def allocate_squares(shares_pct: pd.Series, total_squares: int = 100) -> list[int]:
    raw = shares_pct / 100.0 * total_squares
    floors = raw.astype(int)
    remainder = total_squares - int(floors.sum())
    if remainder > 0:
        frac = (raw - floors).sort_values(ascending=False)
        for idx in frac.index[:remainder]:
            floors.loc[idx] += 1
    return floors.tolist()


def extract_2024_totals(xlsx_path: Path) -> dict[str, float]:
    df = pd.read_excel(xlsx_path, sheet_name="Regional Data")
    mask = df.iloc[:, 1].astype(str).str.strip() == "Total electricity consumption (TWh)"
    if not mask.any():
        raise ValueError("Could not find 'Total electricity consumption (TWh)' in Regional Data.")

    start_idx = int(df.index[mask][0]) + 1
    values: dict[str, float] = {}
    for idx in range(start_idx, len(df)):
        label = df.iloc[idx, 1]
        if pd.isna(label):
            break
        region = str(label).strip()
        val = pd.to_numeric(df.iloc[idx, 4], errors="coerce")
        if pd.notna(val):
            values[region] = float(val)

    required = ["World", "United States", "China", "Europe", "Asia Pacific"]
    missing = [k for k in required if k not in values]
    if missing:
        raise ValueError(f"Missing regions in IEA sheet: {missing}")

    apac_rest = values["Asia Pacific"] - values["China"]
    row_val = values["World"] - (
        values["United States"] + values["China"] + values["Europe"] + apac_rest
    )
    return {
        "United States": values["United States"],
        "China": values["China"],
        "Europe": values["Europe"],
        "Rest of Asia Pacific": apac_rest,
        "Rest of the world": row_val,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 01_waffle_dc_electricity_by_area_2024.csv")
    parser.add_argument("--input", type=Path, default=Path("Data_annex_Energy_and_AI.xlsx"))
    parser.add_argument("--output", type=Path, default=Path("data/01_waffle_dc_electricity_by_area_2024.csv"))
    args = parser.parse_args()

    totals = extract_2024_totals(args.input)
    rows = [
        {"area": area, "members": MEMBERS[area], "twh_2024": twh, "order": i + 1}
        for i, (area, twh) in enumerate(totals.items())
    ]
    out = pd.DataFrame(rows)

    total_twh = float(out["twh_2024"].sum())
    out["share_pct"] = out["twh_2024"] / total_twh * 100.0
    out["squares"] = allocate_squares(out["share_pct"], total_squares=100)
    out["twh_per_square"] = round(total_twh / 100.0, 2)

    out = out[["area", "members", "twh_2024", "share_pct", "squares", "twh_per_square", "order"]]
    assert int(out["squares"].sum()) == 100

    args.output.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(args.output, index=False)
    print(f"Saved {args.output} ({len(out)} rows, total={total_twh:.1f} TWh)")


if __name__ == "__main__":
    main()