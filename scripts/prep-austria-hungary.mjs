// Builds public/data/austriahungary1918.geojson for `austria-hungary-1918` (REDRAWN topic #10).
// Inputs (downloaded once into .cache/geo, not committed):
//   - historical-basemaps world_1914 + world_1920 (A. Ourednik, GPL-3.0, BORDERPRECISION 3 for these units):
//     Austria-Hungary in 1914, and the 1920 states. Each piece = (1920 state) ∩ (Austria-Hungary 1914).
//   - Natural Earth 1:50m admin-0 v4.1.0 via world-atlas@2.0.2 (public domain): scenery only.
// Pieces (focus): AUT, HUN, CSK, YUG, POL, ROU, ITA = the parts of the empire each successor held in 1920.
//   FOCUS_OUTLINE = Austria-Hungary 1914 (incl. Bosnia-Herzegovina, annexed 1908).
// Limits: snapshots, not day-precise; small later changes (Burgenland 1921, Fiume 1924, Sopron plebiscite) are not drawn;
// the empire's coast is historical-basemaps' (coarser than Natural Earth).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import * as turf from '@turf/turf';
const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-50m.json');
const fc = feature(topo, topo.objects.countries);
const CACHE = '.cache/geo'; fs.mkdirSync(CACHE, { recursive: true });
const get = (name, url) => { const p = path.join(CACHE, name); if (!fs.existsSync(p)) execFileSync('curl', ['-sfL', '-o', p, url]); return JSON.parse(fs.readFileSync(p, 'utf8')); };
const HB = 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/';
const H14 = get('hb_world_1914.geojson', HB + 'world_1914.geojson'), H20 = get('hb_world_1920.geojson', HB + 'world_1920.geojson');
const ah = H14.features.find((f) => f.properties.NAME === 'Austro-Hungarian Empire');
const st20 = (n) => H20.features.find((f) => f.properties.NAME === n);
const inter = (a, b) => turf.intersect(turf.featureCollection([a, b]));
const clean = (f, min = 300) => { const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates; const k = polys.filter((c) => turf.area(turf.polygon(c)) / 1e6 >= min); return k.length === 1 ? turf.polygon(k[0]) : turf.multiPolygon(k); };
const d3 = (f) => turf.rewind(turf.simplify(f, { tolerance: 0.006, highQuality: true }), { reverse: true }).geometry;

const SKIP = ['040', '348', '203', '703', '705', '191', '070'];
const out = [];
for (const f of fc.features) {
  if (SKIP.includes(f.id)) continue;
  const b = turf.bbox(f);
  if (b[2] < -12 || b[0] > 45 || b[3] < 34 || b[1] > 62) continue;
  out.push({ type: 'Feature', id: `X${f.id ?? f.properties.name.replace(/\W/g, '')}`, properties: { name: f.properties.name }, geometry: f.geometry });
}
const SUBJECT = [
  ['AUT', 'Austria', 'Austria', [14.6, 47.6]],
  ['HUN', 'Hungary', 'Hungary', [19.3, 47.1]],
  ['CSK', 'Czechoslovakia', 'Czechoslovakia', [17.0, 49.3]],
  ['YUG', 'South Slav state', 'Yugoslavia', [17.0, 44.6]],
  ['POL', 'Poland', 'Poland', [22.0, 49.9]],
  ['ROU', 'Romania', 'Romania', [24.3, 46.6]],
  ['ITA', 'Italy', 'Italy', [12.4, 46.2]],
];
const areas = {};
for (const [id, name, hb, label] of SUBJECT) {
  const p = clean(inter(st20(hb), ah));
  areas[id] = Math.round(turf.area(p) / 1e6);
  out.push({ type: 'Feature', id, properties: { name, label, focus: true }, geometry: d3(p) });
}
out.push({ type: 'Feature', id: 'FOCUS_OUTLINE', properties: { name: 'Austria-Hungary (1914)' }, geometry: d3(ah) });
fs.writeFileSync('public/data/austriahungary1918.geojson', JSON.stringify({
  type: 'FeatureCollection',
  source: 'historical-basemaps 1914/1920 (A. Ourednik, GPL-3.0) for the empire and its successors; Natural Earth 1:50m (public domain) for scenery',
  provenance: ['Each piece = the 1920 state intersected with Austria-Hungary 1914 (snapshots; later small changes not drawn).'],
  features: out,
}));
const total = Object.values(areas).reduce((a, b) => a + b, 0);
console.log('empire', Math.round(turf.area(ah) / 1e6), 'km2; pieces', total);
for (const [k, v] of Object.entries(areas)) console.log(k, v, (100 * v / total).toFixed(1) + '%');
