from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
import pandas as pd

OUT_CSV = Path("11_prompt_water.csv")
COLUMNS = [
    "snapshot_date",
    "model",
    "release_year",
    "prompt_class",
    "output_tokens",
    "onsite_ml",
    "electricity_ml",
    "total_ml",
]


@dataclass(frozen=True)
class PromptWaterRow:
    """Medium-length prompt (~1,000 in / ~1,000 out tokens) water estimate."""

    snapshot_date: str
    model: str
    release_year: int
    prompt_class: str
    output_tokens: int
    onsite_ml: float
    electricity_ml: float
    total_ml: float


# How Hungry is AI? snapshot (2025-10-26, Medium prompt, top 15 per release year)
WATER_RECORDS: tuple[PromptWaterRow, ...] = (
    # 2024
    PromptWaterRow("2025-10-26", "DeepSeek V3 (DeepSeek)", 2024, "Medium", 1000, 8.375670, 53.327334, 61.703004),
    PromptWaterRow("2025-10-26", "Claude 3 Opus", 2024, "Medium", 1000, 1.485269, 48.162327, 49.647596),
    PromptWaterRow("2025-10-26", "Llama 3.1 405B Standard", 2024, "Medium", 1000, 1.427763, 46.297596, 47.725359),
    PromptWaterRow("2025-10-26", "Mistral Large 2 (AWS)", 2024, "Medium", 1000, 1.275836, 41.371115, 42.646952),
    PromptWaterRow("2025-10-26", "Mistral Large 2 (Azure)", 2024, "Medium", 1000, 1.452076, 23.581721, 25.033797),
    PromptWaterRow("2025-10-26", "Llama 3.2 90B (Vision)", 2024, "Medium", 1000, 0.715910, 23.214560, 23.930470),
    PromptWaterRow("2025-10-26", "Llama 3.1 70B Standard", 2024, "Medium", 1000, 0.714412, 23.166007, 23.880419),
    PromptWaterRow("2025-10-26", "Claude 3.5 Haiku", 2024, "Medium", 1000, 0.704893, 22.857337, 23.562230),
    PromptWaterRow("2025-10-26", "Claude 3.5 Sonnet (Oct)", 2024, "Medium", 1000, 0.574393, 18.625637, 19.200030),
    PromptWaterRow("2025-10-26", "o1", 2024, "Medium", 1000, 1.083934, 17.603084, 18.687017),
    PromptWaterRow("2025-10-26", "Llama 3.1 405B Latency Optimized", 2024, "Medium", 1000, 0.476671, 15.456841, 15.933511),
    PromptWaterRow("2025-10-26", "Llama 3 70B", 2024, "Medium", 1000, 0.453300, 14.699004, 15.152304),
    PromptWaterRow("2025-10-26", "GPT-4o (May)", 2024, "Medium", 1000, 0.693341, 11.259865, 11.953206),
    PromptWaterRow("2025-10-26", "Claude 3 Haiku", 2024, "Medium", 1000, 0.301932, 9.790636, 10.092568),
    PromptWaterRow("2025-10-26", "DeepSeek V3 (Azure)", 2024, "Medium", 1000, 0.579931, 9.418087, 9.998019),
    # 2025
    PromptWaterRow("2025-10-26", "o3-pro", 2025, "Medium", 1000, 10.962299, 178.027740, 188.990039),
    PromptWaterRow("2025-10-26", "DeepSeek R1 (DeepSeek) [128k]", 2025, "Medium", 1000, 23.240097, 147.968147, 171.208244),
    PromptWaterRow("2025-10-26", "GPT-5 (high)", 2025, "Medium", 1000, 4.406666, 71.564249, 75.970914),
    PromptWaterRow("2025-10-26", "GPT-5 mini (high)", 2025, "Medium", 1000, 3.795292, 61.635535, 65.430827),
    PromptWaterRow("2025-10-26", "GPT-5 (medium)", 2025, "Medium", 1000, 2.936634, 47.690938, 50.627572),
    PromptWaterRow("2025-10-26", "GPT-5 nano (high)", 2025, "Medium", 1000, 2.290795, 37.202504, 39.493299),
    PromptWaterRow("2025-10-26", "Grok 4", 2025, "Medium", 1000, 2.794234, 36.581179, 39.375413),
    PromptWaterRow("2025-10-26", "o4-mini (high)", 2025, "Medium", 1000, 1.976817, 32.103511, 34.080328),
    PromptWaterRow("2025-10-26", "o3-mini (high)", 2025, "Medium", 1000, 1.838726, 29.860908, 31.699634),
    PromptWaterRow("2025-10-26", "Grok 3 Fast", 2025, "Medium", 1000, 2.241701, 29.347606, 31.589307),
    PromptWaterRow("2025-10-26", "GPT-5 (low)", 2025, "Medium", 1000, 1.734781, 28.172837, 29.907618),
    PromptWaterRow("2025-10-26", "Claude 4 Opus", 2025, "Medium", 1000, 0.809862, 26.261132, 27.070994),
    PromptWaterRow("2025-10-26", "GPT-5 mini (medium)", 2025, "Medium", 1000, 1.558898, 25.316497, 26.875394),
    PromptWaterRow("2025-10-26", "Claude 4 Sonnet", 2025, "Medium", 1000, 0.719695, 23.337318, 24.057013),
    PromptWaterRow("2025-10-26", "o3", 2025, "Medium", 1000, 1.380392, 22.417562, 23.797953),
)


def validate_records(records: tuple[PromptWaterRow, ...], tol: float = 1e-5) -> None:
    seen_keys: set[tuple[str, int, str]] = set()
    counts_by_year: dict[int, int] = {}

    for row in records:
        if not row.model.strip():
            raise ValueError("Model name must be non-empty.")
        if row.release_year not in (2024, 2025):
            raise ValueError(f"Unexpected release_year {row.release_year} for {row.model!r}.")
        if row.output_tokens <= 0:
            raise ValueError(f"Non-positive output_tokens for {row.model!r}.")

        key = (row.snapshot_date, row.release_year, row.model)
        if key in seen_keys:
            raise ValueError(f"Duplicate record: {key}.")
        seen_keys.add(key)

        for field_name in ("onsite_ml", "electricity_ml", "total_ml"):
            val = getattr(row, field_name)
            if val < 0:
                raise ValueError(f"Negative {field_name} for {row.model!r}: {val}.")

        expected_total = row.onsite_ml + row.electricity_ml
        if abs(row.total_ml - expected_total) > tol:
            raise ValueError(
                f"Water sum mismatch for {row.model} ({row.release_year}): "
                f"total_ml={row.total_ml} vs onsite+elec={expected_total}."
            )

        counts_by_year[row.release_year] = counts_by_year.get(row.release_year, 0) + 1

    for yr in (2024, 2025):
        if counts_by_year.get(yr) != 15:
            raise ValueError(f"Expected 15 rows for {yr}, got {counts_by_year.get(yr, 0)}.")


def build_dataframe(records: tuple[PromptWaterRow, ...]) -> pd.DataFrame:
    validate_records(records)
    df = pd.DataFrame([row.__dict__ for row in records], columns=COLUMNS)
    df = df.sort_values(
        by=["release_year", "total_ml", "model"],
        ascending=[True, False, True],
        kind="mergesort",
    ).reset_index(drop=True)
    return df


def main() -> None:
    df = build_dataframe(WATER_RECORDS)
    OUT_CSV.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUT_CSV, index=False)


if __name__ == "__main__":
    main()