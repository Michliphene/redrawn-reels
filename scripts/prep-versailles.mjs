// public/data/versailles1919.geojson — Germany before and after Versailles (1914 → 1920 borders), "our drawing".
// historical-basemaps' 1914/1920/1938 German maps are unusable here (Posen, Silesia and East Prussia are missing or
// mis-assigned), so the pieces are COMPOSED FROM TODAY'S ADMINISTRATIVE UNITS (Natural Earth 1:10m admin-1, PD) that
// best match the 1919–20 borders. Every approximation is logged in public/episodes/versailles-1919/SOURCES.md.
//  GER  Germany as left in 1920 (today's Germany + the units east of the Oder that stayed German in 1920)
//  EP   East Prussia (Warmian-Masurian + Kaliningrad), cut off from the rest by the corridor
//  PL   what Poland received: Posen (Greater Poland), the corridor (Kuyavian-Pomeranian + east Pomeranian)
//  FR   Alsace-Lorraine (Bas-Rhin, Haut-Rhin, Moselle)     SC  North Schleswig (Sønderjylland)
//  DZ   the Free City of Danzig (a rectangle around Gdańsk/Sopot)
//  US   East Upper Silesia (Katowice, Chorzów, Rybnik, Tarnowskie Góry, Lubliniec), to Poland in 1922: a hand-drawn
//       polygon of the 1922 line, clipped to today's Poland; the rest of Prussian Upper Silesia (Gliwice, Bytom,
//       Racibórz) stays in GER. Today's Silesian voivodeship is not in our admin-1 extract, so both are approximate.
// Not drawn as pieces (too small for this map): Eupen-Malmedy, Memel, Hultschin, Saar — they get labels only.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoArea } from 'd3-geo';
import * as turf from '@turf/turf';
const require = createRequire(import.meta.url);
const landTopo = require('world-atlas/land-50m.json');
const countries = feature(require('world-atlas/countries-50m.json'), require('world-atlas/countries-50m.json').objects.countries).features;
const R = 6371.0088, km2 = (g) => (g ? Math.round(geoArea(g) * R * R) : 0);
const adm1 = JSON.parse(fs.readFileSync('scripts/data/ne_admin1_versailles.json', 'utf8')).features;
const fix = (g, min = 0) => {
  if (!g) return null;
  const polys = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
    .map((p) => p.map((ring) => (geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI ? ring.slice().reverse() : ring)))
    .filter((p) => km2({ type: 'Polygon', coordinates: p }) >= min);
  return polys.length ? { type: 'MultiPolygon', coordinates: polys } : null;
};
const T = (g) => turf.rewind(turf.feature(g.geometry ?? g), { reverse: false });
const U = (gs) => gs.slice(1).reduce((a, g) => turf.union(turf.featureCollection([a, T(g)])), T(gs[0]));
const I = (a, b) => turf.intersect(turf.featureCollection([a, b]));
const D = (a, b) => turf.difference(turf.featureCollection([a, b])) ?? null;
const box = (x0, y0, x1, y1) => turf.bboxPolygon([x0, y0, x1, y1]);
const unit = (adm0, name) => { const f = adm1.find((x) => x.properties.adm0_a3 === adm0 && x.properties.name === name); if (!f) throw new Error(`missing ${adm0} ${name}`); return f; };

const deu = countries.find((f) => f.id === '276');
const EAST_STAYED = [unit('POL', 'West Pomeranian'), unit('POL', 'Lubusz'), unit('POL', 'Lower Silesian'), unit('POL', 'Opole')];
const pomE = I(T(unit('POL', 'Pomeranian')), box(17.5, 53, 20, 55));            // east of the Pomeranian/corridor line
const pomW = D(T(unit('POL', 'Pomeranian')), box(17.5, 53, 20, 55));            // Słupsk, Lębork, Bytów stayed German
const gp = I(T(unit('POL', 'Greater Poland')), box(14, 50, 18.15, 54));         // Prussian Posen, without the Russian-partition east
const kp = I(T(unit('POL', 'Kuyavian-Pomeranian')), box(14, 50, 18.9, 54.5));   // Bydgoszcz/Toruń/Grudziądz, without Włocławek/Rypin
const epRaw = U([unit('POL', 'Warmian-Masurian'), unit('RUS', 'Kaliningrad')]);
const dzBox = box(18.45, 54.05, 19.45, 54.46);
const pol = countries.find((f) => f.id === '616');
const prussianUS = D(I(T(pol), box(17.9, 49.93, 19.25, 50.8)), T(unit('POL', 'Opole')));
const eastPoly = turf.polygon([[[18.32, 49.9], [18.4, 50.12], [18.6, 50.22], [18.8, 50.3], [18.88, 50.33], [18.8, 50.42], [18.6, 50.55], [18.52, 50.8], [19.3, 50.8], [19.3, 49.9], [18.32, 49.9]]]);
const US = I(prussianUS, eastPoly);
const westUS = D(prussianUS, eastPoly);

let PL = U([gp, kp, pomE]);
let EP = epRaw;
const DZ = I(U([PL, EP]), dzBox);
PL = D(PL, dzBox) ?? PL; EP = D(EP, dzBox) ?? EP;
const FR = U(['Bas-Rhin', 'Haut-Rhin', 'Moselle'].map((n) => unit('FRA', n)));
const SC = I(T(unit('DNK', 'Syddanmark')), box(8.0, 54.76, 10.06, 55.43));
let GER = U([deu, ...EAST_STAYED, pomW, westUS].filter(Boolean));
GER = D(GER, FR) ?? GER;

const out = [];
const land = feature(landTopo, landTopo.objects.land);
out.push({ type: 'Feature', id: 'LAND', properties: { name: 'land' }, geometry: land.features?.[0]?.geometry ?? land.geometry });
const P = (id, name, label, p, min = 50) => { const g = p ? fix(p.geometry, min) : null; if (!g) { console.log('skip', id); return; } out.push({ type: 'Feature', id, properties: { name, focus: true, label }, geometry: g }); };
P('GER', 'Germany', [10.3, 51.3], GER);
P('EP', 'East Prussia', [21.0, 54.0], EP);
P('PL', 'Poland', [17.6, 52.6], PL);
P('FR', 'Alsace-Lorraine', [7.1, 48.7], FR);
P('SC', 'North Schleswig', [9.2, 55.1], SC, 20);
P('DZ', 'Danzig', [18.65, 54.35], DZ, 20);
P('US', 'East Upper Silesia', [18.9, 50.4], US, 20);

const A = {};
for (const f of out) if (f.id !== 'LAND') A[f.id] = km2(f.geometry);
fs.writeFileSync('public/data/versailles1919.geojson', JSON.stringify({ type: 'FeatureCollection',
  source: 'Natural Earth 1:10m admin-1 + 1:50m (PD), composed into approximate 1919–20 pieces (see SOURCES.md)', areaKm2: A, features: out }));
console.log('areas km²', A, 'lost (FR+PL+SC+DZ+US)', A.FR + A.PL + A.SC + (A.DZ ?? 0) + (A.US ?? 0));
