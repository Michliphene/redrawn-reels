// Builds public/data/germany1945.geojson for `germany-1945` (REDRAWN topic #8: Germany split in two and reunited).
// Inputs (all downloaded once into .cache/, not committed):
//   - Natural Earth 1:50m admin-0 v4.1.0 via world-atlas@2.0.2 (public domain): scenery, Poland, Russia, today's Germany.
//   - Natural Earth 1:10m admin-1 (public domain, github.com/nvkelso/natural-earth-vector): the 16 German Länder,
//     grouped into the 1945 occupation zones.
//   - historical-basemaps world_1938 + world_1945 (A. Ourednik, GPL-3.0): the 1937 Reich outline in the east and the
//     US/French zone line inside today's Baden-Württemberg. Used as input only; the derived shapes are listed below.
//
// Pieces (focus):
//   Z_US     US zone        = Bavaria + Hesse + Bremen (US enclave) + northern Baden-Württemberg (Württemberg-Baden)
//   Z_UK     British zone   = Schleswig-Holstein + Hamburg + Lower Saxony + North Rhine-Westphalia
//   Z_FR     French zone    = Rhineland-Palatinate + southern Baden-Württemberg (Baden, Württemberg-Hohenzollern)
//   SAAR     Saar           = Saarland (French zone in 1945, protectorate 1947, joins West Germany 1 Jan 1957)
//   Z_SU     Soviet zone    = Mecklenburg-W. Pomerania + Brandenburg + Saxony-Anhalt + Saxony + Thuringia
//   BERLIN_W West Berlin (US, UK, French sectors)  · BERLIN_E East Berlin (Soviet sector)
//   LOST_PL  1937 German territory east of the Oder–Neisse placed under Polish administration (1945)
//   LOST_SU  northern East Prussia placed under Soviet administration (today Russia's Kaliningrad oblast)
//   FOCUS_OUTLINE  today's Germany (= 1990)
// Ghost lines: IGB (the inner German border = Soviet zone edge against the western zones), WALL (West Berlin's edge).
//
// Known simplifications (said in SOURCES.md):
//   - Länder are today's; the 1945 zone edges followed older Prussian provinces. Differences (a few districts, e.g.
//     the 1945 Barber–Lyashchenko swaps, Lindau in the French zone, Bremerhaven) are invisible at this scale.
//   - WEST_BERLIN_APPROX is a hand-made outline of the three western sectors (≈ ±1 km), drawn after the 1961–89 wall
//     line on public maps. Only shown at Germany scale and in one close shot.
//   - The 1937 eastern outline comes from historical-basemaps (1938 snapshot minus Austria and the Czech lands).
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

const CACHE = '.cache/geo';
fs.mkdirSync(CACHE, { recursive: true });
const get = (name, url) => {
  const p = path.join(CACHE, name);
  if (!fs.existsSync(p)) execFileSync('curl', ['-sfL', '-o', p, url]);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
};
const NE1 = get('ne_10m_admin_1.geojson', 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson');
const HB38 = get('hb_world_1938.geojson', 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1938.geojson');
const HB45 = get('hb_world_1945.geojson', 'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1945.geojson');

const DEU = '276', POL = '616', RUS = '643', AUT = '040', CZE = '203';
const land = (code) => NE1.features.find((f) => f.properties.adm0_a3 === 'DEU' && f.properties.iso_3166_2 === `DE-${code}`);
const union = (fs_) => fs_.reduce((a, b) => turf.union(turf.featureCollection([a, b])));
const minus = (a, b) => turf.difference(turf.featureCollection([a, b]));
const inter = (a, b) => turf.intersect(turf.featureCollection([a, b]));
const simp = (f) => turf.simplify(f, { tolerance: 0.004, highQuality: true });
// keep only polygon parts above a minimum area (drops slivers from mismatched coastlines)
const clean = (f, minKm2 = 150) => {
  if (!f) return f;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const keep = polys.filter((c) => turf.area(turf.polygon(c)) / 1e6 >= minKm2);
  return keep.length === 1 ? turf.polygon(keep[0]) : turf.multiPolygon(keep);
};

// Baden-Württemberg split along the 1945 US/French zone line (historical-basemaps 1945)
const hbUS = HB45.features.find((f) => f.properties.NAME === 'Germany (USA)');
const BW = land('BW');
const bwUS = clean(inter(BW, turf.buffer(hbUS, 0.5, { units: 'kilometers' })), 50);
const bwFR = clean(minus(BW, bwUS), 50);

const WEST_BERLIN_APPROX = turf.polygon([[
  [13.300, 52.660], [13.335, 52.635], [13.365, 52.605], [13.375, 52.585], [13.385, 52.565], [13.383, 52.550],
  [13.395, 52.540], [13.385, 52.533], [13.378, 52.525], [13.377, 52.516], [13.378, 52.510], [13.390, 52.507],
  [13.410, 52.505], [13.432, 52.505], [13.446, 52.502], [13.455, 52.495], [13.465, 52.482], [13.470, 52.470],
  [13.490, 52.450], [13.505, 52.420], [13.490, 52.400], [13.440, 52.385], [13.400, 52.380], [13.360, 52.390],
  [13.300, 52.400], [13.240, 52.405], [13.180, 52.395], [13.120, 52.410], [13.100, 52.425], [13.115, 52.455],
  [13.112, 52.490], [13.130, 52.530], [13.135, 52.560], [13.160, 52.590], [13.210, 52.630], [13.260, 52.655],
  [13.300, 52.660],
]]);
const berlin = land('BE');
const bW = inter(berlin, WEST_BERLIN_APPROX), bE = minus(berlin, WEST_BERLIN_APPROX);

const zUS = union([land('BY'), land('HE'), land('HB'), bwUS]);
const zUK = union([land('SH'), land('HH'), land('NI'), land('NW')]);
const zFR = union([land('RP'), bwFR]);
const saar = land('SL');
const zSU = minus(union([land('MV'), land('BB'), land('ST'), land('SN'), land('TH')]), berlin);

// 1937 Reich east of today's border: 1938 snapshot minus Austria and the Czech lands, minus today's Germany
const reich38 = HB38.features.find((f) => f.properties.NAME === 'Germany');
let reich37 = minus(minus(reich38, byId(AUT)), byId(CZE));
const lostRaw = minus(reich37, turf.buffer(byId(DEU), 3, { units: 'kilometers' }));
const lostPL = clean(inter(lostRaw, byId(POL)), 400);
const lostSU = clean(inter(lostRaw, byId(RUS)), 400);

const d3 = (f) => turf.rewind(simp(f), { reverse: true }).geometry;
const out = [];
for (const f of fc.features) {
  if (f.id === DEU) continue;
  const b = turf.bbox(f);
  if (b[2] < -12 || b[0] > 45 || b[3] < 34 || b[1] > 72) continue;
  out.push({ type: 'Feature', id: `X${f.id ?? f.properties.name.replace(/\W/g, '')}`, properties: { name: f.properties.name }, geometry: f.geometry });
}
const SUBJECT = [
  ['Z_UK', 'British zone', zUK, [8.6, 52.7]],
  ['Z_US', 'American zone', zUS, [10.9, 49.6]],
  ['Z_FR', 'French zone', zFR, [7.6, 48.6]],
  ['SAAR', 'Saar', saar, [6.95, 49.4]],
  ['Z_SU', 'Soviet zone', zSU, [12.6, 51.8]],
  ['BERLIN_W', 'West Berlin', bW, [13.25, 52.5]],
  ['BERLIN_E', 'East Berlin', bE, [13.5, 52.52]],
  ['LOST_PL', 'To Poland', lostPL, [17.0, 52.6]],
  ['LOST_SU', 'To the USSR', lostSU, [21.2, 54.75]],
];
for (const [id, name, f, label] of SUBJECT) out.push({ type: 'Feature', id, properties: { name, label, focus: true, ...(id.startsWith('BERLIN') ? { noAllLabel: true } : {}) }, geometry: d3(f) });
out.push({ type: 'Feature', id: 'FOCUS_OUTLINE', properties: { name: 'Germany' }, geometry: byId(DEU).geometry });

// inner German border: the Soviet zone's outline where it touches the western zones
const west = union([zUS, zUK]);
const near = turf.buffer(west, 1.5, { units: 'kilometers' });
const runs = [];
let run = [];
for (const ring of (zSU.geometry.type === 'Polygon' ? [zSU.geometry.coordinates[0]] : zSU.geometry.coordinates.map((p) => p[0]))) {
  for (const pt of ring) {
    if (turf.booleanPointInPolygon(pt, near)) run.push(pt);
    else { if (run.length > 1) runs.push(run); run = []; }
  }
  if (run.length > 1) runs.push(run); run = [];
}
const igb = runs.filter((r) => turf.length(turf.lineString(r)) > 20);
out.push({ type: 'Feature', id: 'IGB', properties: { name: 'Inner German border', ghost: true, lines: true }, geometry: turf.simplify(turf.multiLineString(igb), { tolerance: 0.003 }).geometry });
out.push({ type: 'Feature', id: 'WALL', properties: { name: 'Berlin Wall', ghost: true, lines: true }, geometry: { type: 'MultiLineString', coordinates: [bW.geometry.type === 'Polygon' ? bW.geometry.coordinates[0] : bW.geometry.coordinates[0][0]] } });

fs.writeFileSync('public/data/germany1945.geojson', JSON.stringify({
  type: 'FeatureCollection',
  source: 'Natural Earth 1:50m admin-0 v4.1.0 and 1:10m admin-1 (public domain); historical-basemaps 1938/1945 (A. Ourednik, GPL-3.0) for the 1937 eastern outline and the US/French zone line',
  provenance: [
    'Zones built from today\'s Länder (Bremen in the US zone as an enclave; Baden-Württemberg split along the 1945 zone line).',
    'West Berlin = hand-drawn approximation of the three western sectors (±1 km).',
    '1937 eastern territories = historical-basemaps 1938 Germany minus Austria and Czechia, minus today\'s Germany.',
  ],
  features: out,
}));

const km2 = (f) => Math.round(turf.area(f) / 1e6);
console.log(`wrote ${out.length} features; IGB runs ${igb.length}, ${Math.round(igb.reduce((s, r) => s + turf.length(turf.lineString(r)), 0))} km`);
console.log('area km2: US', km2(zUS), 'UK', km2(zUK), 'FR', km2(zFR), 'SAAR', km2(saar), 'SU', km2(zSU), 'W-Berlin', km2(bW), 'E-Berlin', km2(bE), 'lost PL', km2(lostPL), 'lost SU', km2(lostSU), 'today DEU', km2(byId(DEU)));
const all = [zUS, zUK, zFR, saar, zSU, bW, bE, lostPL, lostSU];
console.log('our calculation: lost east share of (today + lost) =', ((km2(lostPL) + km2(lostSU)) / (km2(byId(DEU)) + km2(lostPL) + km2(lostSU)) * 100).toFixed(1), '%');
const where = (pt) => SUBJECT.filter(([, , f]) => turf.booleanPointInPolygon(pt, f)).map(([id]) => id).join(',') || '-';
for (const [n, p] of Object.entries({ Munich: [11.58, 48.14], Frankfurt: [8.68, 50.11], Bremen: [8.8, 53.08], Hamburg: [9.99, 53.55], Cologne: [6.96, 50.94],
  Stuttgart: [9.18, 48.78], Freiburg: [7.85, 47.99], Tübingen: [9.06, 48.52], Karlsruhe: [8.4, 49.0], Mainz: [8.27, 50.0], Saarbrücken: [6.99, 49.23],
  Leipzig: [12.37, 51.34], Rostock: [12.1, 54.09], Schwerin: [11.41, 53.63], Spandau: [13.2, 52.535], Kreuzberg: [13.40, 52.497], Mitte: [13.405, 52.52],
  Pankow: [13.40, 52.57], Potsdam: [13.06, 52.39], Wroclaw: [17.03, 51.1], Szczecin: [14.55, 53.43], Kaliningrad: [20.5, 54.7], Gdansk: [18.65, 54.35], Poznan: [16.93, 52.41], Olsztyn: [20.48, 53.78] }))
  console.log(n.padEnd(12), where(p));
void all;
