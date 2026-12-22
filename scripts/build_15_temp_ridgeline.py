#!/usr/bin/env python3
"""Temperature distributions for four cities, annual and meteorological seasons.
Scott bandwidth and Fahrenheit-to-Celsius conversion validated against the deployed CSV.
"""
import json
from scipy.stats import gaussian_kde
from _build_common import *
FOCUS=['Fargo','Miami','New-York-City','Seattle']
SEASONS={'All':range(1,13),'Winter':[12,1,2],'Spring':[3,4,5],'Summer':[6,7,8],'Autumn':[9,10,11]}
def build(d,bw='scott'):
    d=d[d.city.isin(FOCUS)]
    rows=[];grid=np.linspace(-25,35,140)
    for season,months in SEASONS.items():
        for city in FOCUS:
            g=d[(d.city==city)&d.month.isin(months)].dropna(subset=['temp']);v=g.temp.to_numpy(float)
            if len(v)<2 or np.std(v)==0:raise ValueError(f'Not enough temperature variation: {city}, {season}')
            q1,med,q3=np.quantile(v,[.25,.5,.75]);density=gaussian_kde(v,bw_method=bw)(grid)
            zero=(g[DIRECT]==0).mean()
            rows.append(['osf',city,'dry_bulb',season,len(v),round(q1,2),round(med,2),round(q3,2),round(v.mean(),2),round(grid[density.argmax()],2),round(zero,4),json.dumps(np.round(grid,2).tolist()),json.dumps(np.round(density,6).tolist())])
    return pd.DataFrame(rows,columns='source city metric season count q1 median q3 mean peak_x zero_wue_share x_json density_json'.split())
if __name__=='__main__':
    p=water_parser('15_temp_ridgeline.csv');p.add_argument('--bandwidth',default='scott');args=p.parse_args();bw=args.bandwidth if args.bandwidth in ['scott','silverman'] else float(args.bandwidth);write(build(load_water(args,temperature=True),bw),args)
