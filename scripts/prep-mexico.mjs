// Cession-only map: historical National Atlas polygon, NOT modern-state approximations.
// Source snapshot: scripts/data/mexican-cession-1848.geojson, copied unmodified
// from main out/research-mexico/mexican-cession-1848.geojson.
// Camp Naco / Naco Heritage Alliance credits National Atlas (1997-2014):
// https://www.arcgis.com/home/item.html?id=58448f9b057b402aa0f3496f8453dae7
// https://services6.arcgis.com/clPWQMwZfdWn4MQZ/arcgis/rest/services/Mexican_Cession_1848/FeatureServer
// Scope: 1848 cession excluding Texas claims and the later Gadsden Purchase.
// Historical cartographic generalization, not a cadastral boundary. No 55% claim.
// Preserve source vertices; only normalize winding for d3-geo (outer clockwise,
// holes counterclockwise). LAND is contextual Natural Earth land, not Mexico.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoArea } from 'd3-geo';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const sourcePath = new URL('./data/mexican-cession-1848.geojson', import.meta.url);
const outputPath = new URL('../public/data/mexico1848.geojson', import.meta.url);
const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
if (source.type !== 'FeatureCollection' || source.features.length !== 1) throw new Error('Expected one historical cession feature');
const input = source.features[0];
if (input.properties.NAME !== 'Mexican Cession 1848' || input.properties.DATE_ !== '1848') throw new Error('Unexpected source identity');
if (!['Polygon', 'MultiPolygon'].includes(input.geometry.type)) throw new Error('Expected polygon geometry');
const polygons = input.geometry.type === 'Polygon' ? [input.geometry.coordinates] : input.geometry.coordinates;
const coordinates = polygons.map(p => p.map((ring, index) => {
  if (ring.length < 4 || JSON.stringify(ring[0]) !== JSON.stringify(ring.at(-1))) throw new Error('Unclosed ring');
  if (ring.some(([x,y]) => !Number.isFinite(x) || !Number.isFinite(y) || x < -180 || x > 180 || y < -90 || y > 90)) throw new Error('Invalid WGS84 coordinates');
  const small = geoArea({type:'Polygon', coordinates:[ring]}) < 2 * Math.PI;
  return small === (index === 0) ? ring : ring.slice().reverse();
}));
const geometry = {type:'MultiPolygon', coordinates};
const cededKm2 = Math.round(geoArea(geometry) * 6371.0088 ** 2);
if (cededKm2 < 1300000 || cededKm2 > 1420000) throw new Error(`Unexpected cession area: ${cededKm2}`);
const landTopo = require('world-atlas/land-50m.json');
const land = feature(landTopo, landTopo.objects.land);
const sourceUrl = 'https://www.arcgis.com/home/item.html?id=58448f9b057b402aa0f3496f8453dae7';
const output = {
  type:'FeatureCollection',
  source:'National Atlas of the United States (1997-2014), via Camp Naco / Naco Heritage Alliance; LAND: Natural Earth 1:50m via world-atlas',
  sourceUrl,
  scope:'Mexican Cession 1848 only; excludes Texas claims and Gadsden Purchase. Generalized historical boundary.',
  areaKm2:{CESSION:cededKm2}, cededKm2,
  features:[
    {type:'Feature', id:'LAND', properties:{name:'land'}, geometry:land.features?.[0]?.geometry ?? land.geometry},
    {type:'Feature', id:'CESSION', properties:{name:'Mexican Cession', label:[-115,37], focus:true, sourceUrl}, geometry},
    {type:'Feature', id:'FOCUS_OUTLINE', properties:{name:'Mexican Cession'}, geometry},
  ],
};
fs.writeFileSync(outputPath, JSON.stringify(output));
console.log(JSON.stringify({output:fileURLToPath(outputPath), ids:output.features.map(f=>f.id), cededKm2, squareMiles:Math.round(cededKm2/2.589988110336)}));
