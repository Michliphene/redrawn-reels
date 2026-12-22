// public/data/austria-hungary-1918.geojson — Austria-Hungary (1914) cut into the states that took its land (1920).
// Sources: aourednik/historical-basemaps world_1914 (Austro-Hungarian Empire) and world_1920 (successor states),
// GPL-3.0, BORDERPRECISION 3 (legal, generalised), extracted into scripts/data/hb1914_1920_austria_hungary.json.
// Land from Natural Earth 1:50m (PD) via world-atlas@2.0.2. The pieces derive from historical-basemaps → GPL-3.0.
// Each piece = the 1914 empire ∩ a 1920 state. Slivers under 300 km² (the two snapshots' generalisations
// disagreeing) are dropped; leftovers of the empire not covered by any 1920 state (e.g. Fiume) are logged.
//  AT Austria · HU Hungary · CS Czechoslovakia · YU Kingdom of Serbs, Croats and Slovenes (Yugoslavia)
//  RO Romania · PL Poland · IT Italy · UA (historical-basemaps' 1920 "Ukraine" — logged in SOURCES.md if non-empty)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoArea } from 'd3-geo';
import * as turf from '@turf/turf';
const require = createRequire(import.meta.url);
const landTopo = require('world-atlas/land-50m.json');
const R = 6371.0088, km2 = (g) => (g ? Math.round(geoArea(g) * R * R) : 0);
const hb = JSON.parse(fs.readFileSync('scripts/data/hb1914_1920_austria_hungary.json', 'utf8')).features;
const T = (g) => turf.rewind(turf.feature(g.geometry ?? g), { reverse: false });
const U = (gs) => gs.slice(1).reduce((a, g) => turf.union(turf.featureCollection([a, T(g)])), T(gs[0]));
const I = (a, b) => turf.intersect(turf.featureCollection([a, b]));
const D = (a, b) => turf.difference(turf.featureCollection([a, b])) ?? null;
const fix = (g, min) => {
  if (!g) return null;
  const polys = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
    .map((p) => p.map((ring) => (geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI ? ring.slice().reverse() : ring)))
    .filter((p) => km2({ type: 'Polygon', coordinates: p }) >= min);
  return polys.length ? { type: 'MultiPolygon', coordinates: polys } : null;
};
const AH = T(hb.find((f) => f.properties.year === 1914).geometry);
const state = (name) => { const fs_ = hb.filter((f) => f.properties.year === 1920 && f.properties.NAME === name); return fs_.length ? U(fs_) : null; };
const PIECES = [
  ['AT', 'Austria', 'Austria', [14.6, 47.6]],
  ['HU', 'Hungary', 'Hungary', [19.3, 47.1]],
  ['CS', 'Czechoslovakia', 'Czechoslovakia', [17.2, 49.3]],
  ['YU', 'Kingdom of Serbs, Croats and Slovenes', 'Yugoslavia', [17.0, 44.6]],
  ['RO', 'Romania', 'Romania', [24.4, 46.6]],
  ['PL', 'Poland', 'Poland', [22.5, 49.9]],
  ['IT', 'Italy', 'Italy', [11.8, 46.2]],
  ['UA', 'Ukraine', 'Ukraine', [25.0, 49.0]],
];
const out = [];
const land = feature(landTopo, landTopo.objects.land);
out.push({ type: 'Feature', id: 'LAND', properties: { name: 'land' }, geometry: land.features?.[0]?.geometry ?? land.geometry });
const A = {}; let covered = null;
for (const [id, name, hbName, label] of PIECES) {
  const s = state(hbName); if (!s) { console.log('no 1920 state', hbName); continue; }
  const p = I(AH, s); const g = p ? fix(p.geometry, 300) : null;
  if (!g) { console.log('empty', id); continue; }
  covered = covered ? turf.union(turf.featureCollection([covered, turf.feature(g)])) : turf.feature(g);
  out.push({ type: 'Feature', id, properties: { name, focus: true, label }, geometry: g });
  A[id] = km2(g);
}
const rest = D(AH, covered); const restG = rest ? fix(rest.geometry, 300) : null;
if (restG) { out.push({ type: 'Feature', id: 'REST', properties: { name: 'not assigned in 1920 snapshot', focus: true, label: [14.4, 45.3] }, geometry: restG }); A.REST = km2(restG); }
const empire = fix(AH.geometry, 300);
out.push({ type: 'Feature', id: 'FOCUS_OUTLINE', properties: { name: 'Austria-Hungary 1914', label: [17.5, 47.5] }, geometry: empire });
A.EMPIRE = km2(empire);
fs.writeFileSync('public/data/austria-hungary-1918.geojson', JSON.stringify({ type: 'FeatureCollection',
  source: 'historical-basemaps 1914/1920 (GPL-3.0) ∩, land Natural Earth 1:50m (PD)', areaKm2: A, features: out }));
console.log('areas km²', A);
