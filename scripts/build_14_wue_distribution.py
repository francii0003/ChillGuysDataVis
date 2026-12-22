#!/usr/bin/env python3
"""OSF hourly WUE boxplot statistics. Reconstructed conventions: both availability flags equal 1; metric-specific missing-value exclusion,
actual observations inside 1.5 IQR, first 40 unique raw outliers sorted before rounding.
"""
import json
from _build_common import *
def build(d):
    d=d[(d.DATA_AVAILABILITY_WEATHER==1)&(d.DATA_AVAILABILITY_ENERGY==1)]; rows=[]
    for metric,col in [('direct',DIRECT),('indirect',INDIRECT)]:
        for city,g in d.groupby('city'):
            v=g[col].dropna().to_numpy(dtype=float);q1,med,q3=np.quantile(v,[.25,.5,.75]);iqr=q3-q1
            keep=(v>=q1-1.5*iqr)&(v<=q3+1.5*iqr)
            outliers=np.round(np.unique(v[~keep])[:40],6).tolist()
            rows.append(['osf',city,metric,len(v),v.min(),q1,med,q3,v.max(),v.mean(),iqr,v[keep].min(),v[keep].max(),json.dumps(outliers)])
    columns='source city metric count min q1 median q3 max mean iqr lower_fence upper_fence outliers_json'.split()
    return pd.DataFrame(rows,columns=columns).sort_values(['metric','median'],ascending=[True,False],kind='stable')
if __name__=='__main__':
    args=water_parser('14_wue_distribution.csv').parse_args();write(build(load_water(args)),args,mean_tolerance=1e-14)
