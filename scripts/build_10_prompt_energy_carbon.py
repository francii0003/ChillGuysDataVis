from pathlib import Path
import pandas as pd

OUT_CSV = Path("10_prompt_energy_carbon_2024_2025.csv")

# Top-15 annual benchmark x year (energia Wh e carbonio gCO2e, prompt medio)
# Stanford AI Index 2026 (Figures 1.4.5 / 1.4.6; Jegham et al., 2025)
ROWS = [
    # 2024
    ("DeepSeek V3 (DeepSeek)", 2024, 1.0, 1.0, 15.86, 9.51),
    ("Llama 3.1 405B Standard", 2024, 2.0, 2.0, 9.00, 2.70),
    ("Mistral Large 2 (AWS)", 2024, 3.0, 3.0, 7.45, 2.24),
    ("Mistral Large 2 (Azure)", 2024, 4.0, 5.0, 5.34, 1.82),
    ("o1", 2024, 5.0, 6.0, 4.59, 1.60),
    ("Claude 3.5 Haiku", 2024, 6.0, 7.0, 4.54, 1.36),
    ("Llama 3.1 70B Standard", 2024, 7.0, 8.0, 4.36, 1.31),
    ("Llama 3.2 90B (Vision)", 2024, 8.0, 9.0, 4.13, 1.24),
    ("Llama 3.1 405B Latency Optimized", 2024, 9.0, 10.0, 2.99, 0.90),
    ("Llama 3 70B", 2024, 10.0, 11.0, 2.96, 0.89),
    ("GPT-4o (May)", 2024, 11.0, 12.0, 2.46, 0.83),
    ("GPT-4o mini", 2024, 12.0, 14.0, 1.88, 0.68),
    ("Claude 3 Haiku", 2024, 13.0, None, 1.88, None),
    ("GPT-4o (Nov)", 2024, 14.0, 15.0, 1.68, 0.56),
    ("GPT-4o (Aug)", 2024, 15.0, None, 1.45, None),
    ("Grok 3 Fast", 2024, None, 4.0, None, 2.15),
    ("DeepSeek V3 (Azure)", 2024, None, 13.0, None, 0.73),
    # 2025
    ("DeepSeek V3.2 Exp", 2025, 1.0, 1.0, 23.24, 13.95),
    ("DeepSeek V3.2", 2025, 2.0, 2.0, 23.13, 13.88),
    ("GPT-5 (high)", 2025, 3.0, 3.0, 21.85, 7.43),
    ("o3-pro", 2025, 4.0, 4.0, 21.77, 7.40),
    ("GPT-5 mini (high)", 2025, 5.0, 5.0, 14.90, 5.07),
    ("GPT-5 (medium)", 2025, 6.0, 7.0, 13.08, 4.45),
    ("Grok 4", 2025, 7.0, 6.0, 11.90, 4.58),
    ("GPT-5 (low)", 2025, 8.0, 8.0, 8.35, 2.84),
    ("Kimi K2 Thinking", 2025, 9.0, 10.0, 7.65, 2.29),
    ("GPT-5 nano (high)", 2025, 10.0, 9.0, 7.48, 2.54),
    ("o3-mini (high)", 2025, 11.0, 11.0, 6.71, 2.28),
    ("o4-mini (high)", 2025, 12.0, 12.0, 6.26, 2.13),
    ("Claude 4 Opus", 2025, 14.0, 14.0, 5.32, 1.60),
    ("GPT-5 mini (medium)", 2025, 15.0, 13.0, 5.13, 1.75),
    ("Mistral Medium 3", 2025, None, 15.0, None, 1.52),
]

COLUMNS = ["model", "year", "order_145", "order_146", "wh_avg", "gco2e_avg"]


def main() -> None:
    df = pd.DataFrame(ROWS, columns=COLUMNS)
    df.to_csv(OUT_CSV, index=False, na_rep="")


if __name__ == "__main__":
    main()