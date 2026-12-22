from __future__ import annotations

import argparse
import re
from collections import defaultdict
from pathlib import Path
import pandas as pd

TOP_COMPANIES = [
    "Google",
    "Anthropic",
    "Meta",
    "OpenAI",
    "Amazon",
    "Microsoft",
    "SpaceXAI",
    "Oracle",
    "CoreWeave",
    "ByteDance",
]

CONF_PATTERN = re.compile(r"^(.*?)\s*#(confident|likely|speculative|unspecified)$", re.IGNORECASE)


def parse_entities(cell: object) -> list[tuple[str, str]]:
    if pd.isna(cell):
        return []
    entities: list[tuple[str, str]] = []
    for raw_part in str(cell).split(","):
        part = raw_part.strip()
        if not part:
            continue
        match = CONF_PATTERN.match(part)
        if match:
            name = match.group(1).strip()
            conf = match.group(2).lower()
        else:
            name = part
            conf = "unspecified"
        if name == "Google DeepMind":
            name = "Google"
        entities.append((name, conf))
    return entities


def build_grouped_bar(input_csv: Path) -> pd.DataFrame:
    dc = pd.read_csv(input_csv)

    stats = defaultdict(
        lambda: {
            "Owner": {"mw": 0.0, "confident": 0.0, "likely": 0.0, "speculative": 0.0, "unspecified": 0.0, "sites": set()},
            "User": {"mw": 0.0, "confident": 0.0, "likely": 0.0, "speculative": 0.0, "unspecified": 0.0, "sites": set()},
        }
    )

    for idx, row in dc.iterrows():
        mw = pd.to_numeric(row.get("Current power (MW)"), errors="coerce")
        if pd.isna(mw) or mw <= 0:
            continue
        mw = float(mw)

        for role, col in (("Owner", "Owner"), ("User", "Users")):
            entities = parse_entities(row.get(col))
            if not entities:
                continue
            share = mw / len(entities)
            for name, conf in entities:
                company = name if name in TOP_COMPANIES else "Other companies"
                bucket = stats[company][role]
                bucket["mw"] += share
                bucket[conf] += share
                bucket["sites"].add(idx)

    totals = {
        role: sum(stats[c][role]["mw"] for c in stats)
        for role in ("Owner", "User")
    }

    ordered_companies = TOP_COMPANIES + ["Other companies"]
    records = []
    for order_idx, company in enumerate(ordered_companies, start=1):
        for role in ("Owner", "User"):
            bucket = stats[company][role]
            role_total = totals[role]
            share_pct = (bucket["mw"] / role_total * 100.0) if role_total > 0 else 0.0
            records.append(
                {
                    "company": company,
                    "role": role,
                    "mw": round(bucket["mw"], 3),
                    "mw_confident": round(bucket["confident"], 3),
                    "mw_likely": round(bucket["likely"], 3),
                    "mw_speculative": round(bucket["speculative"], 3),
                    "mw_unspecified": round(bucket["unspecified"], 3),
                    "n_sites": len(bucket["sites"]),
                    "share_of_operating_mw_pct": round(share_pct, 3),
                    "order": order_idx,
                }
            )

    return pd.DataFrame(records)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 03_grouped_bar_owner_vs_user.csv")
    parser.add_argument("--input", type=Path, default=Path("data_centers.csv"))
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/03_grouped_bar_owner_vs_user.csv"),
    )
    args = parser.parse_args()

    out = build_grouped_bar(args.input)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    out.to_csv(args.output, index=False)
    print(f"Saved {args.output} ({len(out)} rows)")


if __name__ == "__main__":
    main()