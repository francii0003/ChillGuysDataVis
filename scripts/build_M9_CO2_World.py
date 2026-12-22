#!/usr/bin/env python3
"""Generate the 2024 carbon map from the supplied Ember yearly global export.
Energy per median Gemini Apps text prompt: 0.24 Wh (Elsworth et al., 2025).
No OWID data or previously generated values are used.
"""
from pathlib import Path
from zipfile import ZipFile
import pandas as pd
import pycountry
from _build_common import ROOT, RAW, parser, write

YEAR = 2024
PROMPT_ENERGY_WH = 0.24
FILENAME = 'release_generation_yearly_global.csv'
SOURCE_COLUMNS = ['Area', 'ISO 3 code', 'Year', 'Area type', 'Electricity source',
                  'Generation (TWh)', 'Share of generation (%)',
                  'Emissions intensity (gCO2e/kWh)']
OUTPUT_COLUMNS = ['country','iso_a3','iso_n3','year','carbon_intensity_g_kwh',
                  'low_carbon_share_pct','electricity_generation_twh',
                  'prompt_energy_wh','co2_per_prompt_mg','ratio_vs_world']


def build(source):
    source = Path(source)
    if source.suffix.lower() == '.zip':
        with ZipFile(source) as archive:
            matches = [n for n in archive.namelist() if Path(n).name == FILENAME and '__MACOSX' not in n]
            if len(matches) != 1:
                raise ValueError(f'Expected exactly one {FILENAME} in archive')
            with archive.open(matches[0]) as handle:
                raw = pd.read_csv(handle, usecols=SOURCE_COLUMNS)
    else:
        raw = pd.read_csv(source, usecols=SOURCE_COLUMNS)
    iso_numeric = {c.alpha_3: c.numeric for c in pycountry.countries}
    # Exclude non-world regional aggregates and economies without a numeric ISO map ID.
    raw = raw.loc[raw.Year.eq(YEAR) & (raw.Area.eq('World') | (
        raw['Area type'].eq('Country or economy') & raw['ISO 3 code'].isin(iso_numeric)))].copy()
    raw['iso_a3'] = raw['ISO 3 code'].where(raw.Area.ne('World'), 'WLD')
    total = raw.loc[raw['Electricity source'].eq('Total generation'),
                    ['Area','iso_a3','Year','Generation (TWh)','Emissions intensity (gCO2e/kWh)']].copy()
    clean = raw.loc[raw['Electricity source'].eq('Clean'), ['iso_a3','Share of generation (%)']]
    result = total.merge(clean, on='iso_a3', how='left', validate='one_to_one').rename(columns={
        'Area':'country','Year':'year','Generation (TWh)':'electricity_generation_twh',
        'Emissions intensity (gCO2e/kWh)':'carbon_intensity_g_kwh',
        'Share of generation (%)':'low_carbon_share_pct'})
    # No estimates for absent carbon intensity (e.g. Lesotho in the supplied export).
    result = result.dropna(subset=['carbon_intensity_g_kwh']).copy()
    if result[['electricity_generation_twh','low_carbon_share_pct']].isna().any().any():
        raise ValueError('Missing generation or clean share in retained Ember rows')
    if not result.low_carbon_share_pct.between(0,100).all():
        raise ValueError('Clean share outside 0–100%')
    result['iso_n3'] = result.iso_a3.map(iso_numeric).fillna('')
    result['prompt_energy_wh'] = PROMPT_ENERGY_WH
    # Wh times gCO2e/kWh is mgCO2e. Calculate from original precision.
    result['co2_per_prompt_mg'] = (result.carbon_intensity_g_kwh * PROMPT_ENERGY_WH).round(2)
    world = result.loc[result.iso_a3.eq('WLD'),'co2_per_prompt_mg']
    if len(world) != 1 or world.iloc[0] <= 0:
        raise ValueError('Expected exactly one positive World estimate')
    result['ratio_vs_world'] = (result.co2_per_prompt_mg / world.iloc[0]).round(2)
    for col, digits in [('carbon_intensity_g_kwh',1),('low_carbon_share_pct',1),('electricity_generation_twh',2)]:
        result[col] = result[col].round(digits)
    result = pd.concat([result[result.iso_a3.eq('WLD')],result[result.iso_a3.ne('WLD')].sort_values('country')])
    return result[OUTPUT_COLUMNS].reset_index(drop=True)


if __name__ == '__main__':
    args = parser('M9_CO2_World.csv', RAW/FILENAME).parse_args()
    write(build(args.source), args, newline='\n')
