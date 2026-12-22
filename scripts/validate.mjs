#!/usr/bin/env node
// Pre-flight for an episode: catches what would break a render or a promise of the channel BEFORE any voice
// credit is spent. Errors stop the pipeline; warnings are things to look at.
//   node scripts/validate.mjs <episodeId> [<episodeId>…]     node scripts/validate.mjs --all [--strict]
// --strict turns warnings into a failing exit code (use it before posting).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EP = (id, f = '') => path.join(ROOT, 'public/episodes', id, f);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const studio = readJson(path.join(ROOT, 'public/studio.json')).series;
const slug = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const MAP_ACTIONS = new Set(['declare', 'pulse', 'label', 'marker', 'date', 'dissolve', 'allLabels', 'units', 'portrait', 'flagSwap', 'shake', 'ghost', 'path', 'bigNumber', 'archive', 'callout', 'region', 'sticker', 'chapter', 'recolor', 'reveal', 'conceal', 'pointer', 'backdrop']);
const MONEY_ACTIONS = { product: ['pulse', 'ghost'], grid: ['fill', 'hint', 'rest'], slice: ['cut'], bars: ['big', 'bar'], card: ['stat'], people: ['light'], lines: ['line'] };
const MINDSET_ACTIONS = { papers: ['mark', 'flip', 'clear', 'pass'], stacks: ['stack', 'light'], trials: ['launch', 'learn'], road: ['walk', 'halt', 'big'], lines: ['line'] };
const DOODLE_ACTIONS = { duel: ['shine', 'light'], race: ['trip'], class: ['mark', 'flip'], bin: ['ignore', 'fly'], study: ['problem', 'lesson', 'try', 'result'], shop: ['open', 'launch', 'bulb'], pile: ['count', 'walk', 'halt'], drafts: ['count'], versions: ['draft'], rule: ['turn'], plane: ['holes', 'patch', 'circle', 'ghost'], gym: ['spawn', 'rounds', 'winner'], stage: ['secret', 'crowd'], tryout: ['stamp', 'unstamp', 'height', 'cry', 'practice', 'bubble'], nos: ['nos', 'kid', 'more', 'book'], late: ['age', 'sign', 'myth'], shrink: ['legends', 'shrink'] };
const BP_GLOBAL = ['tag', 'memo', 'interview', 'line', 'ask'];
const BLUEPRINT_ACTIONS = { plane: ['draw', 'holes', 'armour', 'flip', 'ghost', 'missing', ...BP_GLOBAL], flips: ['spawn', 'rounds', 'winner', 'fly', 'reveal', ...BP_GLOBAL] };
const SCENE_ACTIONS = { Money: MONEY_ACTIONS, Mindset: MINDSET_ACTIONS, Doodle: DOODLE_ACTIONS, Blueprint: BLUEPRINT_ACTIONS };
/** episodes made before the owner's "more than one minute" rule (18 Nov 2026): they keep their length */
export const GRANDFATHERED = new Set(["alaska-1867", "amazon-100", "antarctica-1959", "antarctica-claims", "apple-iphone", "apple-iphone-v2", "bir-tawil", "chipotle-10", "costco-hotdog", "costco-hotdog-v2", "czechoslovakia-1993", "delta-amex", "delta-amex-evidence", "fail-ten-times", "fail-ten-times-doodle", "first-draft", "korea-1945", "louisiana-1803", "mcdonalds-rent", "netflix-100", "poland-1945", "reread-recall", "scent-001-bottle", "scent-004-vanilla", "scent-005-chanel5-v2", "texas-five", "ussr-1991", "ussr-1991-v2"]);
export const MIN_VIDEO_S = 61; // video = voice + 0.5 s tail
const SAFE = { top: 250, bottom: 1440 };

export function seriesIdOf(spec) {
  if (spec.seriesId && studio[spec.seriesId]) return spec.seriesId;
  const k = slug(spec.series);
  for (const [id, e] of Object.entries(studio)) if (slug(id) === k || slug(e.name) === k || (e.legacyNames ?? []).some((n) => slug(n) === k)) return id;
  return Object.keys(studio).find((id) => studio[id].composition === spec.composition) ?? null;
}

/** same tokenisation as pipeline/tts.py: "{Display|spoken}" shows Display */
export function displayWords(say) {
  const out = [];
  for (const m of say.matchAll(/\{([^|}]+)\|([^}]+)\}([^\s{]*)|(\S+)/g)) {
    if (m[4]) out.push(m[4]);
    else { const dw = m[1].split(/\s+/), tail = m[3] ?? ''; if (dw.length === 1) out.push(dw[0] + tail); else { out.push(dw[0]); out.push(dw.slice(1).join(' ') + tail); } }
  }
  return out;
}
const findWord = (words, atWord, occurrence = 1) => {
  const exact = words.filter((w) => w.toLowerCase() === atWord.toLowerCase());
  const prefix = words.filter((w) => norm(w).startsWith(norm(atWord)));
  return (exact.length ? exact : prefix)[occurrence - 1];
};

export function validate(id) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), Wn = (m) => warnings.push(m);
  if (!fs.existsSync(EP(id, 'episode.json'))) return { id, errors: [`public/episodes/${id}/episode.json not found`], warnings };
  let spec;
  try { spec = readJson(EP(id, 'episode.json')); } catch (e) { return { id, errors: [`episode.json is not valid JSON: ${e.message}`], warnings }; }

  // identity
  if (spec.id !== id) E(`"id" is "${spec.id}" but the folder is "${id}"`);
  const sid = seriesIdOf(spec);
  if (!sid) E(`series "${spec.series}" is not in public/studio.json`);
  const comp = spec.composition ?? (sid ? studio[sid].composition : 'Episode');
  if (!spec.title) E('missing "title"'); else if (spec.title.length > 36) Wn(`title is ${spec.title.length} characters (aim for ≤ 36: it must fit two or three lines at full size)`);
  if (!Array.isArray(spec.beats) || !spec.beats.length) return { id, errors: [...errors, 'no beats'], warnings };

  // audio
  const audioId = spec.audio ?? id;
  if (spec.audio) {
    if (!fs.existsSync(EP(spec.audio, 'episode.json'))) E(`"audio": "${spec.audio}" does not exist`);
    else {
      const src = readJson(EP(spec.audio, 'episode.json'));
      if (src.beats.length !== spec.beats.length) E(`shares the audio of ${spec.audio} but has ${spec.beats.length} beats instead of ${src.beats.length}`);
      else src.beats.forEach((b, i) => { if (b.say !== spec.beats[i].say) E(`beat ${spec.beats[i].id}: "say" differs from ${spec.audio} (the voice is shared, so the script must be identical)`); });
    }
  } else if (!spec.voice) E('missing "voice" (or "audio" to reuse another episode\'s)');
  const timings = fs.existsSync(EP(audioId, 'timings.json')) ? readJson(EP(audioId, 'timings.json')) : null;
  if (!timings) Wn('no timings.json yet: cue words are checked against the script only');
  else if (timings.beats.length !== spec.beats.length) E(`timings.json has ${timings.beats.length} beats, episode.json has ${spec.beats.length}: re-run the voice`);

  // sources: the first promise of every channel
  let sources = '';
  if (!fs.existsSync(EP(id, 'SOURCES.md'))) E('SOURCES.md is missing: no figure may be shown without a source');
  else sources = fs.readFileSync(EP(id, 'SOURCES.md'), 'utf8');
  const srcNums = new Set((sources.replace(/,(?=\d{3})/g, '').match(/\d+(?:\.\d+)?/g) ?? []).flatMap((x) => [x, String(Number(x))]));
  const shown = [];
  const collect = (where, v) => { if (typeof v === 'string' || typeof v === 'number') shown.push([where, String(v)]); };

  // map data
  let featureIds = null;
  if (comp === 'Episode') {
    if (!spec.data) E('missing "data" (GeoJSON path)');
    else if (!fs.existsSync(path.join(ROOT, 'public', spec.data))) E(`map data public/${spec.data} not found (run its scripts/prep-*.mjs)`);
    else {
      const geo = readJson(path.join(ROOT, 'public', spec.data));
      featureIds = new Set(geo.features.map((f) => String(f.id)));
      for (const f of geo.features) if ((f.properties?.focus || f.properties?.soviet) && !f.properties?.label) Wn(`feature ${f.id} is a subject but has no properties.label [lon, lat]`);
    }
    if (!spec.timeline?.from || !spec.timeline?.to) E('missing "timeline" {from, to}');
  }
  if (SCENE_ACTIONS[comp]) {
    if (!spec.scenes || !Object.keys(spec.scenes).length) E('missing "scenes"');
    if (!spec.source) E('missing "source" (the line that stays on screen)'); else collect('source', spec.source);
    for (const [sidk, def] of Object.entries(spec.scenes ?? {})) {
      if (!SCENE_ACTIONS[comp][def.type]) E(`scene "${sidk}": unknown type "${def.type}"`);
      for (const k of ['price', 'tag', 'cardTitle', 'cardSub', 'gradeLabel', 'front', 'back', 'leftLabel', 'leftLit', 'rightLabel', 'rightLit', 'rightDim', 'badge', 'bubble', 'binLabel', 'ignoreLabel', 'worksLabel', 'secret', 'secretSmall', 'crowdLabel', 'truth', 'heightA', 'heightB', 'quote', 'year', 'mythText', 'mythNote', 'contract']) collect(`scene ${sidk}.${k}`, def[k]);
    }
  }
  collect('title', spec.title);

  // beats and cues
  const seen = new Set();
  let scene = null;
  const perScene = {};
  spec.beats.forEach((b, i) => {
    if (!b.id) return E(`beat #${i} has no id`);
    if (seen.has(b.id)) E(`duplicate beat id "${b.id}"`);
    seen.add(b.id);
    if (!b.say || !b.say.trim()) E(`beat ${b.id}: empty "say"`);
    const words = timings?.beats[i]?.words.map((w) => w.w) ?? displayWords(b.say ?? '');
    if (b.scene) { scene = b.scene; if (SCENE_ACTIONS[comp] && !spec.scenes?.[scene]) E(`beat ${b.id}: scene "${scene}" is not declared in "scenes"`); }
    collect(`beat ${b.id}.kicker`, b.kicker);
    if (b.camera?.fit && featureIds && !['FOCUS', 'SOVIET'].includes(b.camera.fit) && !featureIds.has(b.camera.fit)) E(`beat ${b.id}: camera fit "${b.camera.fit}" is not a feature id`);
    for (const a of b.actions ?? []) {
      const where = `beat ${b.id} · ${a.type}`;
      if (comp === 'Episode' && !MAP_ACTIONS.has(a.type)) E(`${where}: unknown action type`);
      if (SCENE_ACTIONS[comp]) {
        const type = spec.scenes?.[scene]?.type;
        const allowed = SCENE_ACTIONS[comp];
        if (a.type !== 'callout' && type && !allowed[type]?.includes(a.type)) E(`${where}: not an action of a "${type}" scene (${allowed[type].join(', ')}, callout)`);
        (perScene[scene] ??= []).push(a.type);
      }
      for (const key of ['atWord', 'retreatWord', 'stampWord']) {
        if (!a[key]) continue;
        // retreat/stamp words may be spoken in a later beat: search from this beat onwards
        const pool = key === 'atWord' ? words : spec.beats.slice(i).flatMap((bb, k) => timings?.beats[i + k]?.words.map((w) => w.w) ?? displayWords(bb.say ?? ''));
        if (!findWord(pool, a[key], key === 'atWord' ? a.occurrence ?? 1 : 1)) E(`${where}: ${key} "${a[key]}"${a.occurrence ? ` (occurrence ${a.occurrence})` : ''} is not spoken in ${key === 'atWord' ? 'this beat' : 'this beat or after'} — say: "${b.say}"`);
      }
      if (featureIds) {
        const ids = [a.id, ...(a.ids ?? [])].filter((x) => typeof x === 'string');
        if (['declare', 'pulse', 'ghost', 'recolor', 'reveal', 'conceal'].includes(a.type)) for (const x of ids) if (!featureIds.has(x)) E(`${where}: "${x}" is not a feature id of ${spec.data}`);
      }
      // assets (missing ones are skipped at render, never fatal: so say it now)
      for (const code of [a.flag, a.from, a.to].filter((x) => typeof x === 'string')) if (comp === 'Episode' && (a.type !== 'path') && !fs.existsSync(path.join(ROOT, 'public/assets/flags', `${code}.svg`))) Wn(`${where}: flag "${code}" has no public/assets/flags/${code}.svg (it will be skipped)`);
      if (a.type === 'portrait' && !fs.existsSync(path.join(ROOT, 'public/assets/portraits', `${a.key}.jpg`))) Wn(`${where}: portrait "${a.key}" has no image (the card will be skipped)`);
      if (a.emoji && !['json', 'png'].some((x) => fs.existsSync(path.join(ROOT, 'public/assets/emoji', `${a.emoji}.${x}`)))) Wn(`${where}: emoji "${a.emoji}" not in public/assets/emoji (it will be skipped)`);
      if (a.type === 'backdrop' && !fs.existsSync(path.join(ROOT, 'public', a.src ?? ''))) E(`${where}: backdrop public/${a.src} not found`);
      if (a.type === 'archive' && a.src && !fs.existsSync(path.join(ROOT, 'public', a.src))) Wn(`${where}: image public/${a.src} not found`);
      // layout: DA v2 keeps everything readable inside the platform safe area
      if ((spec.da ?? 1) >= 2 && typeof a.y === 'number' && (a.y < SAFE.top || a.y > SAFE.bottom - 60)) Wn(`${where}: y=${a.y} is outside the safe area (${SAFE.top}–${SAFE.bottom}): the platform interface will cover it`);
      for (const k of ['text', 'label', 'lightLabel', 'lightValue', 'sub', 'amount', 'value', 'big', 'caption', 'stamp', 'small', 'flagNote', 'date']) collect(`${where}.${k}`, a[k]);
    }
    if (b.date) collect(`beat ${b.id}.date`, b.date);
  });
  for (const [sc, types] of Object.entries(perScene)) {
    if (types.filter((x) => x === 'bar').length > 2) Wn(`scene "${sc}": more than 2 bars`);
    if (types.filter((x) => x === 'stat').length > 2) Wn(`scene "${sc}": more than 2 stats`);
  }

  // every figure on screen must be in SOURCES.md
  if (sources) {
    const missing = new Map();
    for (const [where, text] of shown) {
      const isDate = /\.date$/.test(where) && /^\d{4}(-\d\d-\d\d)?$/.test(text);
      const nums = isDate ? [text.slice(0, 4)] : (text.replace(/,(?=\d{3})/g, '').match(/\d+(?:\.\d+)?/g) ?? []);
      for (const n of nums) {
        // sourced = the same number is written in SOURCES.md, possibly in another unit (15000000 ↔ "15 million", 5.778 ↔ "5,778")
        const v = Number(n);
        const forms = isDate ? [n] : [1, 1e3, 1e6, 1e9, 1e-3, 1e-6, 1e-9].map((k) => String(Number((v * k).toPrecision(12))));
        if (!forms.some((f) => srcNums.has(f))) (missing.get(n) ?? missing.set(n, []).get(n)).push(where);
      }
    }
    for (const [n, wheres] of missing) Wn(`figure ${n} is on screen (${wheres.slice(0, 2).join('; ')}${wheres.length > 2 ? '…' : ''}) but not in SOURCES.md`);
  }

  // rhythm
  if (timings) {
    const hook = timings.beats[0];
    if (hook.end - hook.start > 4) Wn(`hook lasts ${(hook.end - hook.start).toFixed(1)} s (aim for ≤ 3.5 s)`);
    const video = timings.duration + 0.5;
    if (!GRANDFATHERED.has(id) && video < MIN_VIDEO_S) E(`video lasts ${video.toFixed(1)} s: every reel must run more than one minute (owner's rule, 18 Nov 2026). Add a beat; aim for 62–75 s of voice`);
    else if (timings.duration > 80) Wn(`voice lasts ${timings.duration.toFixed(1)} s (aim for 62–75 s)`);
  }
  if ((spec.da ?? 1) >= 2 && spec.keywords && !Array.isArray(spec.keywords)) E('"keywords" must be a list of words');
  if (spec.direction) {
    const d = spec.direction;
    if ((spec.da ?? 1) < 2) E('direction controls require da: 2');
    if (!['hold', 'reveal', 'crane'].includes(d.opening)) E('direction.opening must be hold, reveal or crane');
    for (const [key, value, min, max] of [['drift', d.drift, 0, 15], ['openingSeconds', d.openingSeconds, 0.1, 5], ['light.elevation', d.light?.elevation, 10, 85], ['light.azimuth', d.light?.azimuth, -180, 180]]) {
      if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max)) E(`direction.${key} must be ${min}–${max}`);
    }
    if (d.sound && d.sound !== 'sparse') E('direction.sound must be sparse or omitted');
    if (!spec.creative) Wn('direction selected without a creative brief: run npm run direct -- ' + id);
  }
  if (spec.creative) {
    for (const key of ['direction', 'thesis', 'opening', 'composition', 'rhythm', 'payoff', 'sound']) if (typeof spec.creative[key] !== 'string' || !spec.creative[key].trim()) E(`creative.${key} must explain the episode choice`);
    if (spec.creative.references !== undefined && (!Array.isArray(spec.creative.references) || spec.creative.references.some((r) => !r.source || !r.principle))) E('creative.references must list source + observed principle');
  }
  for (const [scene, def] of Object.entries(spec.scenes ?? {})) {
    if (def.camera?.dur !== undefined && (!Number.isFinite(def.camera.dur) || def.camera.dur < 0 || def.camera.dur > 5)) E(`scene ${scene}: camera.dur must be 0–5 seconds`);
    if (def.camera?.cut !== undefined && typeof def.camera.cut !== 'boolean') E(`scene ${scene}: camera.cut must be boolean`);
  }
  return { id, errors, warnings, series: sid, composition: comp, da: spec.da ?? 1 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const ids = args.includes('--all') ? fs.readdirSync(path.join(ROOT, 'public/episodes')).filter((d) => fs.existsSync(EP(d, 'episode.json'))).sort() : args.filter((a) => !a.startsWith('--'));
  if (!ids.length) { console.error('usage: node scripts/validate.mjs <episodeId>… | --all [--strict]'); process.exit(2); }
  let bad = 0, warned = 0;
  for (const id of ids) {
    const r = validate(id);
    const tag = r.errors.length ? 'FAIL' : r.warnings.length ? 'warn' : ' ok ';
    console.log(`[${tag}] ${id}${r.series ? `  (${r.series} · ${r.composition} · DA ${r.da})` : ''}`);
    for (const e of r.errors) console.log(`    ✗ ${e}`);
    for (const w of r.warnings) console.log(`    ! ${w}`);
    if (r.errors.length) bad++;
    if (r.warnings.length) warned++;
  }
  console.log(`${ids.length} episode(s): ${bad} failing, ${warned} with warnings`);
  process.exit(bad || (strict && warned) ? 1 : 0);
}
