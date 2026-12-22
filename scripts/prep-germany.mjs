// public/data/germany1945.geojson — Germany split in four zones (1945), two states (1949), one again (1990).
// Sources:
//  - occupation zones from aourednik/historical-basemaps world_1945 (GPL-3.0, BORDERPRECISION 3, generalised),
//    extracted into scripts/data/hb1945_germany_zones.json. The Saar Protectorate is merged into the French zone
//    (it was split off from it in 1947 and joined West Germany only in 1957; below this reel's detail, logged).
//  - Berlin from the 96 Ortsteile of today's Berlin (Geoportal Berlin / Amt für Statistik Berlin-Brandenburg,
//    dl-de/by-2-0), dissolved into the Soviet sector (East Berlin) and the three western sectors (West Berlin).
//    Old borough lines follow Ortsteil lines: East Berlin = Pankow, Lichtenberg, Marzahn-Hellersdorf,
//    Treptow-Köpenick, Ortsteil Mitte and Ortsteil Friedrichshain. West Staaken (East-administered until 1990)
//    is counted in West Berlin: below the reel's detail, logged.
//  - land from Natural Earth 1:50m (PD) via world-atlas@2.0.2.
// Derived pieces are GPL-3.0 (from historical-basemaps).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoArea } from 'd3-geo';
import * as turf from '@turf/turf';
const require = createRequire(import.meta.url);
const landTopo = require('world-atlas/land-50m.json');
const R = 6371.0088, km2 = (g) => Math.round(geoArea(g) * R * R);
const zones = JSON.parse(fs.readFileSync('scripts/data/hb1945_germany_zones.json', 'utf8')).features;
const ot = JSON.parse(fs.readFileSync('scripts/data/berlin_ortsteile.json', 'utf8')).features;
const EAST_BEZ = ['Pankow', 'Lichtenberg', 'Marzahn-Hellersdorf', 'Treptow-Köpenick'];
const EAST_OT = ['Mitte', 'Friedrichshain'];
const isEast = (f) => EAST_BEZ.includes(f.properties.BEZIRK) || EAST_OT.includes(f.properties.OTEIL);

const T = (g) => turf.rewind(turf.feature(g), { reverse: false });
const union = (gs) => gs.slice(1).reduce((a, g) => turf.union(turf.featureCollection([a, T(g)])), T(gs[0]));
// d3 wants clockwise outer rings (the opposite of RFC 7946): fix every ring whose area is the whole globe
const fix = (g, min = 0) => {
  if (!g) return null;
  const polys = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)
    .map((p) => p.map((ring) => (geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI ? ring.slice().reverse() : ring)))
    .filter((p) => km2({ type: 'Polygon', coordinates: p }) >= min);
  return polys.length ? { type: 'MultiPolygon', coordinates: polys } : null;
};
const simp = (f, tol) => turf.simplify(f, { tolerance: tol, highQuality: true });
const zone = (n) => zones.find((f) => f.properties.NAME === n).geometry;

const wb = simp(union(ot.filter((f) => !isEast(f)).map((f) => f.geometry)), 0.002);
const eb = simp(union(ot.filter(isEast).map((f) => f.geometry)), 0.002);
const berlin = turf.union(turf.featureCollection([wb, eb]));
const sov = turf.difference(turf.featureCollection([T(zone('Germany (Soviet)')), berlin]));
const fr = union([zone('Germany (France)'), zone('Saar Protectorate')]);

const out = [];
const land = feature(landTopo, landTopo.objects.land);
out.push({ type: 'Feature', id: 'LAND', properties: { name: 'land' }, geometry: land.features?.[0]?.geometry ?? land.geometry });
const P = (id, name, label, g, extra = {}) => out.push({ type: 'Feature', id, properties: { name, focus: true, label, ...extra }, geometry: fix(g, 5) });
P('SOV', 'Soviet zone', [12.6, 51.9], sov.geometry);
P('UK', 'British zone', [8.9, 52.6], zone('Germany (UK)'));
P('US', 'American zone', [10.9, 49.6], zone('Germany (USA)'));
P('FR', 'French zone', [7.6, 49.0], fr.geometry);
P('WB', 'West Berlin', [13.25, 52.5], wb.geometry);
P('EB', 'East Berlin', [13.5, 52.5], eb.geometry);

// the ring around West Berlin (the Wall + the outer border fence), for a `path` cue: [lon, lat] pairs, 4 decimals
const ring = (wb.geometry.type === 'Polygon' ? wb.geometry.coordinates[0] : wb.geometry.coordinates.sort((a, b) => b[0].length - a[0].length)[0][0]);
const step = Math.max(1, Math.floor(ring.length / 60));
const pathCoords = ring.filter((_, i) => i % step === 0).concat([ring[0]]).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]);
fs.writeFileSync('public/data/germany1945.geojson', JSON.stringify({ type: 'FeatureCollection',
  source: 'historical-basemaps world_1945 (GPL-3.0) + Berlin Ortsteile (Geoportal Berlin, dl-de/by-2-0) + Natural Earth 1:50m (PD); derived pieces GPL-3.0',
  areaKm2: Object.fromEntries(out.filter((f) => f.id !== 'LAND').map((f) => [f.id, km2(f.geometry)])), wallRing: pathCoords, features: out }));
fs.writeFileSync('scripts/data/west_berlin_ring.json', JSON.stringify(pathCoords));
console.log('areas km²', Object.fromEntries(out.filter((f) => f.id !== 'LAND').map((f) => [f.id, km2(f.geometry)])), 'ring points', pathCoords.length);
