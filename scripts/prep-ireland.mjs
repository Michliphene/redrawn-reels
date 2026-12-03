// Builds public/data/ireland1921.geojson for `ireland-1921` (REDRAWN topic #13, myth-bust).
// Natural Earth 1:50m admin-0 v4.1.0 via world-atlas@2.0.2 (scenery, Ireland) and NE 1:10m admin-1 (the 26 districts of
// Northern Ireland, merged), all public domain. NE admin-1 cached in .cache/geo (see prep-germany.mjs).
// Pieces (focus): NI = Northern Ireland (the six counties); IRL = the other 26 counties (Irish Free State 1922, today Ireland).
// FOCUS_OUTLINE = the island. Ghost line BORDER = the land boundary between the two (499 km per Wikipedia; NE's
// generalised line is shorter). The border has not changed since 1920–21 (no land was exchanged after 1925).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import * as turf from '@turf/turf';
const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-50m.json');
const fc = feature(topo, topo.objects.countries);
const byId = (id) => fc.features.find((f) => f.id === id);
const CACHE = '.cache/geo'; fs.mkdirSync(CACHE, { recursive: true });
const p1 = path.join(CACHE, 'ne_10m_admin_1.geojson');
if (!fs.existsSync(p1)) execFileSync('curl', ['-sfL', '-o', p1, 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson']);
const NE1 = JSON.parse(fs.readFileSync(p1, 'utf8'));
const ni10 = NE1.features.filter((f) => f.properties.adm0_a3 === 'GBR' && f.properties.geonunit === 'Northern Ireland')
  .reduce((a, b) => turf.union(turf.featureCollection([a, b])));
const irl = byId('372');
// NI with Ireland's 1:50m edge: everything of the 10m NI polygon not inside Ireland (avoids gaps/overlaps at the border)
const ni = turf.difference(turf.featureCollection([turf.simplify(ni10, { tolerance: 0.003 }), turf.buffer(irl, 0.05, { units: 'kilometers' })]));
const simp = (f) => turf.simplify(f, { tolerance: 0.003, highQuality: true });
const d3 = (f) => turf.rewind(simp(f), { reverse: true }).geometry;
const out = [];
for (const f of fc.features) {
  if (f.id === '372') continue;
  const b = turf.bbox(f);
  if (b[2] < -30 || b[0] > 25 || b[3] < 40 || b[1] > 66) continue;
  out.push({ type: 'Feature', id: `X${f.id ?? f.properties.name.replace(/\W/g, '')}`, properties: { name: f.properties.name }, geometry: f.geometry });
}
out.push({ type: 'Feature', id: 'NI', properties: { name: 'Northern Ireland', label: [-6.7, 54.62], focus: true }, geometry: d3(ni) });
out.push({ type: 'Feature', id: 'IRL', properties: { name: 'Irish Free State', label: [-8.0, 53.2], focus: true }, geometry: d3(irl) });
out.push({ type: 'Feature', id: 'FOCUS_OUTLINE', properties: { name: 'Ireland (island)' }, geometry: turf.union(turf.featureCollection([simp(irl), simp(ni)])).geometry });
// the land border: Ireland's outline where it touches Northern Ireland
const near = turf.buffer(ni10, 1.2, { units: 'kilometers' });
const ring = (irl.geometry.type === 'Polygon' ? [irl.geometry.coordinates] : irl.geometry.coordinates).map((p) => p[0]);
const runs = []; let run = [];
for (const r of ring) { for (const pt of r) { if (turf.booleanPointInPolygon(pt, near)) run.push(pt); else { if (run.length > 1) runs.push(run); run = []; } } if (run.length > 1) runs.push(run); run = []; }
const lines = runs.filter((r) => turf.length(turf.lineString(r)) > 10);
out.push({ type: 'Feature', id: 'BORDER', properties: { name: 'Irish border', ghost: true, lines: true }, geometry: turf.multiLineString(lines).geometry });
fs.writeFileSync('public/data/ireland1921.geojson', JSON.stringify({
  type: 'FeatureCollection',
  source: 'Natural Earth 1:50m admin-0 v4.1.0 and 1:10m admin-1 (public domain)',
  provenance: ['NI = the 26 NE admin-1 districts of Northern Ireland merged, trimmed to Ireland\'s 1:50m edge.'],
  features: out,
}));
console.log('NI km2', Math.round(turf.area(ni) / 1e6), 'IRL km2', Math.round(turf.area(irl) / 1e6), 'border runs', lines.length, Math.round(lines.reduce((s, r) => s + turf.length(turf.lineString(r)), 0)), 'km (generalised)');
