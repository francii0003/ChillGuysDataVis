#!/usr/bin/env python3
"""Rebuild the download CSV from the shipped observed preview grid.
No imputations; the grid already contains paired, screened Landsat observations.
This does not reconstruct the upstream Landsat processing or annual.json.
"""
import json
from _build_common import *
def build(source):
    p=json.loads(Path(source).read_text()); distance=np.array(p['distance'],dtype=float);rows=[]
    bands=[('0–0.5 km',0,500),('0.5–1 km',500,1000),('1–2 km',1000,2000),('2–5 km',2000,5000),('≥5 km',5000,np.inf)]
    for variable in ['lst','ndvi']:
        before=np.array(p['periods'][variable]['before'],dtype=float);after=np.array(p['periods'][variable]['after'],dtype=float)
        for label,lo,hi in bands:
            mask=(distance>=lo)&(distance<hi)&np.isfinite(before)&np.isfinite(after)
            b=float(before[mask].mean());a=float(after[mask].mean());rows.append((variable,label,int(mask.sum()),b,a,float((after[mask]-before[mask]).mean())))
    return pd.DataFrame(rows,columns=['variable','label','n','before','after','change'])
if __name__=='__main__':
    args=parser('local-spatial/paired-distance.csv',ROOT/'data/local-spatial/preview.json').parse_args();write(build(args.source),args)
