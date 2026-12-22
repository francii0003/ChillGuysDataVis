#!/usr/bin/env python3
"""Filter a Cleanview export to Virginia, select project fields, sort by MW.
Use the supplied historical 932-row Cleanview snapshot.
https://cleanview.co/samples ; https://cleanview.co/data-centers/virginia
"""
from _build_common import *
COLS='id project_name developer status construction_start operating_year total_facility_capacity_mw it_capacity_mw estimated_investment_usd building_square_footage county state latitude longitude tenant end_user utility iso_rto'.split()
ALIASES={'id':['project_id','data_center_id'],'project_name':['name','project'],'construction_start':['construction_start_date','construction_start_month'],'operating_year':['year_online','operation_year'],'total_facility_capacity_mw':['capacity_mw','total capacity (MW)','total facility capacity (MW)'],'it_capacity_mw':['IT capacity (MW)'],'estimated_investment_usd':['estimated investment ($)','estimated_investment'],'building_square_footage':['building area (sq ft)','square_footage'],'latitude':['lat'],'longitude':['lon','lng'],'iso_rto':['iso/rto']}
def build(d):
    mapping={find_col(d,[c]+ALIASES.get(c,[])):c for c in COLS}
    x=d.rename(columns=mapping)[COLS].copy();x=x[x.state.astype(str).str.strip().str.upper().isin(['VA','VIRGINIA'])].copy();x['state']='VA'
    for c in ['operating_year','total_facility_capacity_mw','it_capacity_mw','estimated_investment_usd','building_square_footage','latitude','longitude']:
        x[c]=pd.to_numeric(x[c],errors='raise').astype(float)
    x['id']=pd.to_numeric(x.id,errors='raise').astype(int)
    if x.id.duplicated().any():raise ValueError('Duplicate IDs')
    # The original uses Unknown for these three missing categories.
    for c in ['developer','utility','iso_rto']:
        x[c]=x[c].fillna('Unknown')
    # Reproduce the original tie order: object quicksort on reversed input,
    # with missing capacities ranked below every nonnegative capacity.
    # Explicit object dtype avoids NumPy's platform-dependent numeric SIMD sort.
    key=x['total_facility_capacity_mw'].fillna(-np.inf).to_numpy(dtype=object)
    order=len(key)-1-np.argsort(key[::-1],kind='quicksort')[::-1]
    return x.iloc[order]
if __name__=='__main__':
    args=parser('M1_Virginia.csv',RAW/'cleanview-sample-virginia-data-centers.csv').parse_args();write(build(pd.read_csv(args.source)),args)
