import { section as makeSection, renderAnnual } from "./local-spatial.js";
export const section = makeSection("M6_Annual", "When did the local environmental contrast change?", "Annual summer observations reveal whether the contrast developed gradually or is concentrated in particular years.", "7", "Annual rural-relative thermal contrast, 2014–2024.", "Common valid support across all eleven summers. No gaps are interpolated. The figure is hidden until all eleven years have been processed.");
export const render = renderAnnual;
