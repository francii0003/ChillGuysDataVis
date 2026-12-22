#!/usr/bin/env python3
"""Rebuild the GPT-3 water map from published Table 1 and project map metadata.
Source: Li et al. (2025), Making AI Less 'Thirsty', Table 1, page 5 of the supplied PDF.
https://crystal.uta.edu/~mislam/pdfs/2025_CACM.pdf
The values are extracted directly from the supplied PDF, not recomputed from its
rounded PUE/WUE/EWIF inputs. The map centroids and the list of locations with
no public metrics are editorial metadata from the project, retained explicitly.
"""
from _build_common import *
# Read the published numbers directly from Table 1 of the supplied PDF.
# Published values must not be recalculated from rounded WUE/PUE/EWIF.
def extract_table(source):
    import pymupdf
    with pymupdf.open(source) as doc:
        for page in doc:
            text=page.get_text(sort=True)
            if 'Table 1: Estimate of GPT-3' not in text: continue
            rows=[]
            for line in text.splitlines():
                fields=line.split()
                if len(fields)<11: continue
                try: values=[float(v) for v in fields[-10:]]
                except ValueError: continue
                name=' '.join(fields[:-10])
                if name.rstrip('*') not in {line.split('|')[0] for line in GEO.splitlines()}: continue
                rows.append((name,values))
            if len(rows)!=18 or len({name for name,_ in rows})!=18:
                raise ValueError(f'Expected 18 unique Table 1 entries; got {len(rows)}')
            return rows
    raise ValueError('Table 1 was not found in the supplied PDF')
# Explicit project cartographic annotations (not measured water data).
GEO='''U.S. Average|USA||39.8283|-98.5795
Arizona|USA|04|34.0489|-111.0937
Georgia|USA|13|32.1656|-82.9001
Illinois|USA|17|40.6331|-89.3985
Iowa|USA|19|41.878|-93.0977
Texas|USA|48|31.9686|-99.9018
Virginia|USA|51|37.4316|-78.6569
Washington|USA|53|47.7511|-120.7401
Wyoming|USA|56|43.076|-107.2903
Australia|AUS||-25.2744|133.7751
Denmark|DNK||56.2639|9.5018
Finland|FIN||61.9241|25.7482
India|IND||20.5937|78.9629
Indonesia|IDN||-0.7893|113.9213
Ireland|IRL||53.1424|-7.6921
Mexico|MEX||23.6345|-102.5528
Netherlands|NLD||52.1326|5.2913
Sweden|SWE||60.1282|18.6435'''
# Project's curated Microsoft presence list; no metrics imputed.
MISSING_COUNTRIES='Austria:AUT,Brazil:BRA,Canada:CAN,Germany:DEU,Greece:GRC,Italy:ITA,Japan:JPN,Malaysia:MYS,New Zealand:NZL,Poland:POL,Singapore:SGP,South Africa:ZAF,South Korea:KOR,Spain:ESP,Taiwan:TWN,United Kingdom:GBR'
MISSING_STATES='California:06,Indiana:18,Michigan:26,Nevada:32,North Carolina:37,Ohio:39,Wisconsin:55'
NOTES={'Singapore':'Microsoft published PUE/WUE but WRI has no EWIF (excluded by Li et al.)','Taiwan':'Only design PUE/WUE published and WRI has no EWIF (excluded by Li et al.)'}
COLS='location region_type projected_2023 iso_a3 us_fips lat lon pue onsite_wue_l_kwh offsite_ewif_l_kwh training_onsite_million_l training_offsite_million_l training_total_million_l request_onsite_ml request_offsite_ml request_total_ml requests_per_500ml data_status status_note'.split()
def build(source):
    geo={v[0]:v[1:] for l in GEO.splitlines() if (v:=l.split('|'))};rows=[]
    for name,values in extract_table(source):
        projected=name.endswith('*');name=name.rstrip('*');iso,fips,lat,lon=geo[name]
        region='US Benchmark' if name=='U.S. Average' else 'US State' if fips else 'Country'
        rows.append([name,region,projected,iso,fips,lat,lon,*[str(float(v)) for v in values],'paper',''])
    for line in MISSING_COUNTRIES.split(','):
        name,iso=line.split(':');rows.append([name,'Country',False,iso,'',*['']*12,'no_public_metrics',NOTES.get(name,'')])
    for line in MISSING_STATES.split(','):
        name,fips=line.split(':');rows.append([name,'US State',False,'USA',fips,*['']*12,'no_public_metrics',''])
    return pd.DataFrame(rows,columns=COLS)
if __name__=='__main__':
    args=parser('M8_GPT3_Water.csv',RAW/'MakingAILessThirsty.pdf').parse_args();write(build(args.source),args,newline='\n',final_newline=False)
