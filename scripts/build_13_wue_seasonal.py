#!/usr/bin/env python3
"""Monthly WUE averages, 2019–2023, all 58 cities. Source: OSF g3zvd.
Shared by seasonal lines and circular plot. Missing values excluded per metric.
"""
from _build_common import *
def build(d):
    result=d.groupby(['city','month'],sort=True)[[DIRECT,COLD,INDIRECT]].mean().reset_index().rename(columns={'city':'series'})
    result.insert(0,'source','osf');return result
if __name__=='__main__':
    args=water_parser('13_wue_seasonal.csv').parse_args();write(build(load_water(args)),args)
