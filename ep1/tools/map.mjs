// Alsace-Lorraine map data from Natural Earth 10m (world-atlas countries + admin-1 units). Writes ep1/src/map.json.
// The moving border = one line slid between two real ones: `east` (today's frontier) and `west` (the 1871-1918 frontier).
import fs from 'node:fs'; import {feature} from 'topojson-client'; import * as turf from '@turf/turf'; import {geoMercator, geoPath} from 'd3-geo';
const world = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
const C = feature(world, world.objects.countries).features;
const adm = JSON.parse(fs.readFileSync('scripts/data/ne_admin1_versailles.json')).features.filter(f => ['Moselle', 'Bas-Rhin', 'Haut-Rhin'].includes(f.properties.name));
let reg = turf.union(turf.featureCollection(adm.map(f => turf.feature(f.geometry))));
let ring = (reg.geometry.type === 'Polygon' ? reg.geometry.coordinates : reg.geometry.coordinates.sort((a, b) => b[0].length - a[0].length)[0])[0].slice(0, -1);
const foreign = ['Germany', 'Luxembourg', 'Switzerland', 'Belgium'].map(n => C.find(f => f.properties.name === n));
const lines = foreign.map(f => turf.polygonToLine(f)).flatMap(l => l.type === 'FeatureCollection' ? l.features : [l]).flatMap(l => l.geometry.type === 'MultiLineString' ? l.geometry.coordinates.map(c => turf.lineString(c)) : [l]);
const near = p => Math.min(...lines.map(l => turf.pointToLineDistance(turf.point(p), l)));
const flag = ring.map(p => near(p) < 1.2);
// longest cyclic run of "foreign" points = east line; the rest = west line
const n = ring.length; let best = [0, 0];
for (let i = 0; i < n; i++) if (flag[i] && !flag[(i + n - 1) % n]) { let k = 0, gap = 0, last = 0; while (k < n) { if (flag[(i + k) % n]) { gap = 0; last = k; } else if (++gap > 6) break; k++; } if (last > best[1]) best = [i, last]; }
let east = [], west = []; for (let k = 0; k <= best[1]; k++) east.push(ring[(best[0] + k) % n]); for (let k = best[1]; k <= n; k++) west.push(ring[(best[0] + k) % n]);
if (east[0][1] < east.at(-1)[1]) east.reverse(); if (west[0][1] < west.at(-1)[1]) west.reverse();
const P = geoMercator().center([7.45, 48.52]).scale(200 * 180 / Math.PI).translate([540, 830]);
const res = (l, N) => { const q = l.map(P), d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return Array.from({length: N}, (_, j) => { const s = d.at(-1) * j / (N - 1); let i = 1; while (i < d.length - 1 && d[i] < s) i++; const u = (s - d[i - 1]) / (d[i] - d[i - 1] || 1); return [0, 1].map(k => +(q[i - 1][k] + (q[i][k] - q[i - 1][k]) * u).toFixed(1)); }); };
const box = [-4, 42, 19, 55.5], path = geoPath(P).digits(1), countries = {};
for (const f of C) { const bb = turf.bbox(f); if (bb[2] < box[0] || bb[0] > box[2] || bb[3] < box[1] || bb[1] > box[3]) continue; try { const k = turf.bboxClip(f, box); if (k.geometry.type === 'MultiPolygon') k.geometry.coordinates = k.geometry.coordinates.filter(q => q.length && q[0].length > 3); const g = turf.rewind(k, {reverse: true}); const d = path(g); if (d) countries[f.properties.name] = d; } catch (e) { console.log('!!', f.properties.name, e.message); } }
fs.writeFileSync('ep1/src/map.json', JSON.stringify({countries, region: path(turf.rewind(reg, {reverse: true})), east: res(east, 260), west: res(west, 260), home: P([7.7497, 48.5846]).map(v => +v.toFixed(1))}));
console.log(Object.keys(countries).join(), 'east', east.length, east[0], east.at(-1), 'west', west.length, west[0], west.at(-1), 'home', P([7.7497, 48.5846]));
