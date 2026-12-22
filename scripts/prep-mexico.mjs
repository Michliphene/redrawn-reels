// public/data/mexico1848.geojson — Mexico before and after the Treaty of Guadalupe Hidalgo (1848) and the Gadsden Purchase (1853).
// Pieces:
//  CESSION  the Mexican Cession of 1848 — National Atlas of the United States polygon (1997–2014), via Camp Naco /
//           Naco Heritage Alliance (https://www.arcgis.com/home/item.html?id=58448f9b057b402aa0f3496f8453dae7),
//           snapshot in scripts/data/mexican-cession-1848.geojson, vertices unchanged (only the winding is normalised).
//  TX       Texas, today's state (us-atlas, US Census, PD): independent 1836, annexed 1845, recognised by Mexico in 1848.
//           Texas' 1836–50 claims beyond today's state are not drawn (logged in SOURCES.md).
//  GAD      the Gadsden strip (1853): today's Arizona + New Mexico minus the 1848 cession (our derivation).
//  MEX      today's Mexico (Natural Earth 1:50m, PD).          LAND  Natural Earth land, context only.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoArea } from 'd3-geo';
import * as turf from '@turf/turf';
const require = createRequire(import.meta.url);
const R = 6371.0088, km2 = (g) => (g ? Math.round(geoArea(g) * R * R) : 0);
// d3 wants outer rings clockwise: flip any ring that encloses more than a hemisphere; drop slivers
const fix = (g, min = 0) => {
  if (!g) return null;
  const polys = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
    .map((p) => p.map((ring) => (geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI ? ring.slice().reverse() : ring)))
    .filter((p) => km2({ type: 'Polygon', coordinates: p }) >= min);
  return polys.length ? { type: 'MultiPolygon', coordinates: polys } : null;
};
const T = (g) => turf.rewind(turf.feature(g.geometry ?? g), { reverse: false });

const src = JSON.parse(fs.readFileSync('scripts/data/mexican-cession-1848.geojson', 'utf8'));
const cession = src.features[0];
if (cession.properties.NAME !== 'Mexican Cession 1848') throw new Error('unexpected cession source');
const statesTopo = require('us-atlas/states-10m.json');
const states = feature(statesTopo, statesTopo.objects.states).features;
const st = (n) => T(states.find((f) => f.properties.name === n));
const worldTopo = require('world-atlas/countries-50m.json');
const mex = feature(worldTopo, worldTopo.objects.countries).features.find((f) => f.id === '484');
const landTopo = require('world-atlas/land-50m.json');
const land = feature(landTopo, landTopo.objects.land);

const azNm = turf.union(turf.featureCollection([st('Arizona'), st('New Mexico')]));
// south of the Gila and west of the Rio Grande: the rest of AZ+NM outside the polygon is the old Texas claim in eastern NM
const gad = turf.intersect(turf.featureCollection([turf.difference(turf.featureCollection([azNm, T(cession)])), turf.bboxPolygon([-115, 31, -106.4, 33.6])]));
const tx = st('Texas');

const out = [{ type: 'Feature', id: 'LAND', properties: { name: 'land' }, geometry: land.features?.[0]?.geometry ?? land.geometry }];
const P = (id, name, label, g, min) => out.push({ type: 'Feature', id, properties: { name, focus: true, label }, geometry: fix(g, min) });
P('MEX', 'Mexico', [-102.5, 23.6], mex.geometry, 300);
P('TX', 'Texas', [-99.3, 31.3], tx.geometry, 300);
P('CESSION', 'Mexican Cession', [-114.5, 37.5], cession.geometry, 0);
P('GAD', 'Gadsden strip', [-110.6, 32.0], gad.geometry, 2000);

const A = Object.fromEntries(out.filter((f) => f.id !== 'LAND').map((f) => [f.id, km2(f.geometry)]));
const before = A.MEX + A.TX + A.CESSION + A.GAD;
const lostShare = (A.TX + A.CESSION) / before;
fs.writeFileSync('public/data/mexico1848.geojson', JSON.stringify({ type: 'FeatureCollection',
  source: 'Mexican Cession: National Atlas of the United States (via Camp Naco); Texas, Arizona, New Mexico: us-atlas (US Census, PD); Mexico and land: Natural Earth 1:50m (PD)',
  areaKm2: A, lostShare: +lostShare.toFixed(3), features: out }));
console.log('areas km²', A, '| lost in 1848 (Texas + cession) / Mexico before', lostShare.toFixed(3), '| cession sq mi', Math.round(A.CESSION / 2.58999));
