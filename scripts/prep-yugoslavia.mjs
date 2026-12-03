// Builds public/data/yugoslavia1991.geojson for `yugoslavia-1991` (REDRAWN topic #9, format C: guess the count).
// Natural Earth 1:50m admin-0 v4.1.0 via world-atlas@2.0.2 (public domain).
//
// Pieces (focus):
//   SVN, HRV, BIH, MKD, MNE   today's states = the former republics' borders (unchanged at this scale)
//   SRB_FULL  Serbia as a republic of Yugoslavia, 1991–2008: NE Serbia ∪ NE Kosovo (Kosovo was an autonomous
//             province of Serbia; under UN administration from 1999, UNSCR 1244). Shown until Feb 2008.
//   SRB       NE Serbia without Kosovo (hidden; revealed in Feb 2008 together with KOS)
//   KOS       Kosovo (hidden until 17 Feb 2008). NEVER coloured as a state: neutral grey + "DISPUTED"
//             (declared independence 2008; recognised by some countries, not by Serbia). NE 4.1 draws Kosovo
//             as its own unit (de facto view): we only use its outline.
//   FOCUS_OUTLINE  the SFR Yugoslavia = union of the seven outlines
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature, merge } from 'topojson-client';
import * as turf from '@turf/turf';
const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-50m.json');
const geoms = topo.objects.countries.geometries;
const fc = feature(topo, topo.objects.countries);
const byName = (n) => fc.features.find((f) => f.properties.name === n);
const NAMES = ['Slovenia', 'Croatia', 'Bosnia and Herz.', 'Serbia', 'Montenegro', 'Macedonia', 'Kosovo'];

const d3 = (f) => turf.rewind(f, { reverse: true }).geometry;
const out = [];
for (const f of fc.features) {
  if (NAMES.includes(f.properties.name)) continue;
  const b = turf.bbox(f);
  if (b[2] < -12 || b[0] > 45 || b[3] < 30 || b[1] > 62) continue;
  out.push({ type: 'Feature', id: `X${f.id ?? f.properties.name.replace(/\W/g, '')}`, properties: { name: f.properties.name }, geometry: f.geometry });
}
const srbFull = turf.union(turf.featureCollection([byName('Serbia'), byName('Kosovo')]));
const SUBJECT = [
  ['SVN', 'Slovenia', byName('Slovenia'), [14.85, 46.1], {}],
  ['HRV', 'Croatia', byName('Croatia'), [15.7, 45.45], {}],
  ['BIH', 'Bosnia and Herzegovina', byName('Bosnia and Herz.'), [17.8, 44.2], {}],
  ['SRB_FULL', 'Serbia', srbFull, [20.8, 44.0], { noAllLabel: true }],
  ['SRB', 'Serbia', byName('Serbia'), [20.8, 44.0], { hidden: true }],
  ['MNE', 'Montenegro', byName('Montenegro'), [19.25, 42.8], {}],
  ['MKD', 'North Macedonia', byName('Macedonia'), [21.7, 41.6], {}],
  ['KOS', 'Kosovo (disputed)', byName('Kosovo'), [20.9, 42.6], { hidden: true }],
];
for (const [id, name, f, label, extra] of SUBJECT) out.push({ type: 'Feature', id, properties: { name, label, focus: true, ...extra }, geometry: d3(f) });
out.push({ type: 'Feature', id: 'FOCUS_OUTLINE', properties: { name: 'Yugoslavia (1991)' }, geometry: merge(topo, geoms.filter((g) => NAMES.includes(g.properties.name))) });

fs.writeFileSync('public/data/yugoslavia1991.geojson', JSON.stringify({
  type: 'FeatureCollection',
  source: 'Natural Earth 1:50m admin-0 v4.1.0 (public domain) via world-atlas@2.0.2',
  provenance: [
    'Serbia shown with Kosovo (SRB_FULL) until 17 Feb 2008; afterwards Serbia and Kosovo are separate pieces, Kosovo in neutral grey with "DISPUTED".',
    'Republic borders of 1991 = today\'s international borders at this scale.',
  ],
  features: out,
}));
const km2 = (f) => Math.round(turf.area(f) / 1e6);
console.log(`wrote ${out.length} features`);
for (const [id, , f] of SUBJECT) console.log(id.padEnd(9), km2(f), 'km2');
