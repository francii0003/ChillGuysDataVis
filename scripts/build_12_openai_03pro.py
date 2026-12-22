from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import pandas as pd

WATER_BENCHMARK_CSV = Path("11_prompt_water.csv")
OUT_CSV = Path("12_openai_o3pro.csv")

MODEL_NAME = "o3-pro"
RELEASE_YEAR = 2025
PROMPT_CLASS = "Medium"
FALLBACK_O3PRO_MEDIUM_ML = 188.990039
GLASS_ML = 200.0

COLUMNS = [
    "id",
    "scenario",
    "subtitle",
    "token_profile",
    "water_ml",
    "glasses_200ml",
    "is_benchmark",
]


@dataclass(frozen=True)
class ScenarioSpec:
    """Workload scenario scaled proportionally from the o3-pro Medium benchmark."""

    id: str
    scenario: str
    subtitle: str
    token_profile: str
    scale_factor: float
    is_benchmark: bool


SCENARIOS: tuple[ScenarioSpec, ...] = (
    ScenarioSpec(
        id="short_prompt",
        scenario="Short prompt",
        subtitle="Quick factual question or lookup",
        token_profile="100 in / 300 out",
        scale_factor=0.2,
        is_benchmark=False,
    ),
    ScenarioSpec(
        id="email_draft",
        scenario="Email or summary",
        subtitle="Drafting a message or short recap",
        token_profile="300 in / 500 out",
        scale_factor=0.4,
        is_benchmark=False,
    ),
    ScenarioSpec(
        id="medium_prompt",
        scenario="Medium prompt",
        subtitle="Standard benchmark (Figure 9)",
        token_profile="1,000 in / 1,000 out",
        scale_factor=1.0,
        is_benchmark=True,
    ),
    ScenarioSpec(
        id="code_review",
        scenario="Code review or PR",
        subtitle="Inspecting a diff and suggesting fixes",
        token_profile="2,000 in / 1,500 out",
        scale_factor=1.7,
        is_benchmark=False,
    ),
    ScenarioSpec(
        id="long_doc",
        scenario="Long document analysis",
        subtitle="Summarizing a multi-page report",
        token_profile="10,000 in / 1,500 out",
        scale_factor=2.2,
        is_benchmark=False,
    ),
    ScenarioSpec(
        id="daily_5_prompts",
        scenario="5-prompt work block",
        subtitle="Morning triage and follow-ups",
        token_profile="5x medium prompts",
        scale_factor=5.0,
        is_benchmark=False,
    ),
    ScenarioSpec(
        id="session_10_prompts",
        scenario="10-prompt study/coding session",
        subtitle="30-min reasoning-heavy session",
        token_profile="10x medium prompts",
        scale_factor=10.0,
        is_benchmark=False,
    ),
)


def load_o3pro_benchmark_ml(benchmark_csv: Path = WATER_BENCHMARK_CSV) -> float:
    """Read o3-pro Medium total_ml from 11_prompt_water.csv, or fall back to constant."""
    if not benchmark_csv.exists():
        return FALLBACK_O3PRO_MEDIUM_ML

    df = pd.read_csv(benchmark_csv)
    match = df[
        (df["model"].astype(str).str.strip() == MODEL_NAME)
        & (pd.to_numeric(df["release_year"], errors="coerce") == RELEASE_YEAR)
        & (df["prompt_class"].astype(str).str.strip() == PROMPT_CLASS)
    ]
    if match.empty:
        return FALLBACK_O3PRO_MEDIUM_ML

    return float(pd.to_numeric(match["total_ml"], errors="coerce").iloc[0])


def build_dataframe(base_ml: float, scenarios: tuple[ScenarioSpec, ...] = SCENARIOS) -> pd.DataFrame:
    if base_ml <= 0:
        raise ValueError(f"Base benchmark water must be positive, got {base_ml}.")

    rows = []
    seen_ids: set[str] = set()
    for spec in scenarios:
        if spec.id in seen_ids:
            raise ValueError(f"Duplicate scenario id: {spec.id!r}.")
        seen_ids.add(spec.id)

        water_ml = base_ml * spec.scale_factor
        glasses_200ml = water_ml / GLASS_ML
        rows.append(
            {
                "id": spec.id,
                "scenario": spec.scenario,
                "subtitle": spec.subtitle,
                "token_profile": spec.token_profile,
                "water_ml": water_ml,
                "glasses_200ml": glasses_200ml,
                "is_benchmark": "true" if spec.is_benchmark else "false",
            }
        )

    return pd.DataFrame(rows, columns=COLUMNS)


def main() -> None:
    base_ml = load_o3pro_benchmark_ml()
    df = build_dataframe(base_ml)
    OUT_CSV.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUT_CSV, index=False)


if __name__ == "__main__":
    main()