from pathlib import Path
import numpy as np
import pandas as pd

FRONTIER_CSV = Path("frontier_ai_models.csv")
OUT_CSV = Path("09_scatter_training_compute_emissions_2012_2026.csv")

# t CO2e, Stanford AI Index 2026, Figure 1.4.3
FIG_143_CO2E_TONS = {
    "AlexNet": 0.01,
    "VGG16": 0.31,
    "RoBERTa Large": 5.50,
    "GPT-3 175B (davinci)": 588.00,
    "Megatron-Turing NLG 530B": 1432.00,
    "GPT-4 (Mar 2023)": 5184.00,
    "Falcon-180B": 2973.00,
    "Llama 3.1-405B": 8930.00,
    "Grok 3": 59200.00,
    "Grok 4": 72816.00,
}

GPT3_WATER_NOTE = (
    "~700,000 L (~185,000 gal) estimated blue water for GPT-3 training "
    "(Li et al., 2023, cited in Stanford AI Index 2026)"
)


def main() -> None:
    df = pd.read_csv(FRONTIER_CSV)

    df["pub_dt"] = pd.to_datetime(df["Publication date"], errors="coerce")
    df["year"] = df["pub_dt"].dt.year
    df["training_compute_flop"] = pd.to_numeric(
        df["Training compute (FLOP)"], errors="coerce"
    )
    df["training_power_w"] = pd.to_numeric(
        df["Training power draw (W)"], errors="coerce"
    )
    df["training_time_h"] = pd.to_numeric(
        df["Training time (hours)"], errors="coerce"
    )

    df = df[
        df["year"].between(2012, 2026, inclusive="both")
        & df["training_compute_flop"].notna()
        & (df["training_compute_flop"] > 0)
    ].copy()

    df["fig143_co2e_tons"] = df["Model"].map(FIG_143_CO2E_TONS)
    df["is_fig143_highlighted"] = df["fig143_co2e_tons"].notna()
    df["has_power"] = df["training_power_w"].notna()
    df["has_time"] = df["training_time_h"].notna()
    df["gpt3_water_note"] = np.where(
        df["Model"] == "GPT-3 175B (davinci)", GPT3_WATER_NOTE, ""
    )

    out = pd.DataFrame(
        {
            "model": df["Model"],
            "publication_date": df["pub_dt"].dt.strftime("%Y-%m-%d"),
            "year": df["year"].astype(int),
            "organization": df["Organization"],
            "country": df["Country (of organization)"],
            "training_compute_flop": df["training_compute_flop"],
            "training_power_w": df["training_power_w"],
            "training_time_h": df["training_time_h"],
            "has_power": df["has_power"],
            "has_time": df["has_time"],
            "estimation_method": df["Training compute estimation method"],
            "fig143_co2e_tons": df["fig143_co2e_tons"],
            "is_fig143_highlighted": df["is_fig143_highlighted"],
            "gpt3_water_note": df["gpt3_water_note"],
        }
    ).sort_values(["publication_date", "model"], kind="mergesort")

    out.to_csv(OUT_CSV, index=False)


if __name__ == "__main__":
    main()