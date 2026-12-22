from __future__ import annotations

import argparse
import re
from pathlib import Path
import pandas as pd

EUROPE_COUNTRIES = {
    "Finland", "France", "Germany", "Iceland", "Ireland", "Italy",
    "Netherlands", "Norway", "Poland", "Portugal", "Spain", "Sweden",
    "Switzerland", "United Kingdom",
}

APAC_COUNTRIES = {
    "Australia", "India", "Indonesia", "Japan", "Malaysia", "Singapore",
    "South Korea", "Taiwan", "Thailand", "Vietnam",
}

CONF_RE = re.compile(r"^(.*?)\s*#(confident|likely|speculative|unspecified)$", re.IGNORECASE)


def map_macroarea(country: str) -> str:
    c = str(country).strip()
    if c == "United States":
        return "United States"
    if c == "China":
        return "China"
    if c in EUROPE_COUNTRIES:
        return "Europe"
    if c in APAC_COUNTRIES:
        return "Rest of Asia Pacific"
    return "Rest of the world"


def parse_owner(cell: object) -> tuple[str, str]:
    if pd.isna(cell) or not str(cell).strip():
        return "Unknown", "unknown"
    first = str(cell).split(",")[0].strip()
    m = CONF_RE.match(first)
    if m:
        owner = m.group(1).strip() or "Unknown"
        conf = m.group(2).lower()
    else:
        owner = first
        conf = "unspecified"
    if owner == "Google DeepMind":
        owner = "Google"
    return owner, conf


def build_packing_csv(input_csv: Path, output_csv: Path) -> None:
    df = pd.read_csv(input_csv)

    records = []
    for _, row in df.iterrows():
        country = str(row.get("Country", "")).strip()
        site = str(row.get("Name", "")).strip()
        mw = pd.to_numeric(row.get("Current power (MW)"), errors="coerce")
        h100 = pd.to_numeric(row.get("Current H100 equivalents"), errors="coerce")
        if not site or pd.isna(mw) or mw <= 0:
            continue

        owner, conf = parse_owner(row.get("Owner"))
        records.append(
            {
                "country": country,
                "owner": owner,
                "site": site,
                "mw": float(mw),
                "h100_equivalents": float(h100) if pd.notna(h100) else 0.0,
                "macroarea": map_macroarea(country),
                "owner_confidence": conf,
            }
        )

    out = (
        pd.DataFrame(records)
        .sort_values(["macroarea", "country", "owner", "site"])
        .reset_index(drop=True)
    )
    output_csv.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(output_csv, index=False)
    print(f"Saved {output_csv} ({len(out)} sites)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 06_circle_packing_hierarchy.csv")
    parser.add_argument("--input", type=Path, default=Path("data_centers.csv"))
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/06_circle_packing_hierarchy.csv"),
    )
    args = parser.parse_args()
    build_packing_csv(args.input, args.output)


if __name__ == "__main__":
    main()