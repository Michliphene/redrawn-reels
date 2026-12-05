/**
 * UNGRADED #009 — "It was never 10,000 hours." (episode `ten-thousand-hours`) · hour-counter art direction · raea
 *
 * Not the notebook of #004/#005, the turntable of #006, the desk of #007 or the record board of #008: a practice room
 * (AI backdrop, art/, Nano Banana). A big mechanical hour counter rolls its digit drums (10,000 → 20,000 → 10,000 →
 * 1,100 → 20 MINUTES → 10,000), ten violin students stand on a shelf (half turn grey), a metronome swings all reel, and
 * paper cards carry the practice checklist, the 2014 review's bars and the rule flip. Every fact is in
 * public/episodes/ten-thousand-hours/SOURCES.md.
 */

import { AbsoluteFill, Audio, Composition, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Entity, ToneMapping } from "raea/3d";
import { Cuboid, Cylinder, Mesh3d, Sphere, Torus } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { AmbientLight, DirectionalLight, PointLight, SpotLight } from "raea/light";
import { Quat, Transform } from "raea/transform";
import { Camera3d } from "raea/camera";
import { LinearRgba, Srgba } from "raea/color";
import TIMINGS from "./timings.json";
import GLYPHS from "./glyphs.json";

/* ================================================================== tokens */
const FPS = 30, W = 1080, H = 1920;
const SAFE = { top: 250, bottom: 1440, left: 64, right: 1016, railFrom: 860, railX: 930 };
const ZONES = { hud: { top: 250 }, title: { top: 318 }, captions: { top: 1170, bottom: 1410 } };
const C = {
  paper: "#F7F2E4", card: "#FFFDF6", back: "#EDE3CC", ink: "#1E2A5A", pencil: "#6A6A80", red: "#D9344A",
  hl: "#FFE04A", mint: "#6FDDB8", tape: "rgba(233,212,160,0.94)", note: "#FFE77A", gold: "#E8B530",
  amber: "#F0A93A", teal: "#2FA889",
};
const DUR = TIMINGS.duration + 1.0;
const TITLE = "It was never\n10,000 hours.";
const WHISPER = "Ask the man who counted.";
const SOURCE = "Ericsson & Pool, Peak, 2016 · Psych. Review, 1993";
/* caption accents, keyed by beat (and "#n" for the nth occurrence); numbers are automatic */
const KEYWORDS = ["hook:expert.", "hook:not", "book:Berlin.", "study:ten", "study:thousand", "avg:average.", "avg:Half", "masters:masters.", "masters:promising.", "beatles:eleven", "beatles:hundred.", "kind:kind", "kind:feedback", "meta:fifth", "meta:four", "meta:percent.", "school:kind", "school:counts.", "do:twenty", "do:minutes", "do:wrong,", "loop:magic", "loop:counting"];
const glow = (hex: string, k: number) => LinearRgba.from(Srgba.hex(hex)).mul(k);

/* ================================================================== time */
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (t: number, at: number, d: number) => clamp01((t - at) / Math.max(1e-6, d));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = {
  out3: (x: number) => 1 - Math.pow(1 - x, 3),
  inOut3: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  back: (x: number, c = 1.9) => 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2),
};
const pop = (t: number, t0: number, d = 0.35) => (t < t0 ? 0 : ease.back(ramp(t, t0, d)));
const life = (t: number, t0: number, hold?: number, fadeIn = 0.15, fadeOut = 0.25) => {
  if (t < t0) return 0;
  const a = ramp(t, t0, fadeIn);
  return hold == null ? a : Math.min(a, 1 - ramp(t, t0 + hold, fadeOut));
};
const hit = (t: number, t0: number, attack = 0.1, release = 0.5) => (t < t0 ? 0 : t < t0 + attack ? (t - t0) / attack : 1 - ramp(t, t0 + attack, release));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const drift = (t: number, seed = 0, speed = 1) =>
  (Math.sin(t * 0.61 * speed + seed * 1.7) + Math.sin(t * 0.37 * speed + seed * 4.1) * 0.6 + Math.sin(t * 1.13 * speed + seed * 2.3) * 0.25) / 1.85;
const rad = (d: number) => (d * Math.PI) / 180;

type Word = { w: string; start: number; end: number };
const BEATS: Record<string, { start: number; end: number; words: Word[] }> = Object.fromEntries(TIMINGS.beats.map((b: any) => [b.id, b]));
const strip = (s: string) => s.replace(/[.,…:?!"]+$/, "").replace(/^"/, "");
const w = (beat: string, word: string, n = 1) => {
  const exact = BEATS[beat]?.words.filter((x) => x.w === word) ?? [];
  const ws = exact.length ? exact : BEATS[beat]?.words.filter((x) => strip(x.w) === strip(word)) ?? [];
  if (!ws[n - 1]) throw new Error(`anchor missing: "${word}" #${n} in beat ${beat}`);
  return ws[n - 1].start;
};
const B = (beat: string) => BEATS[beat].start;

/* ================================================================== the ballpoint kit, as SVG strings (port of src/doodle/ink.tsx) */
type Pt = [number, number];
let BOIL = 0; // the tremble bucket, set per frame (changes every 3 frames)
const J = (seed: number, b: number, amp: number) => (hash(seed * 12.9898 + b * 78.233) - 0.5) * 2 * amp;
const f1 = (n: number) => n.toFixed(1);
const seg = (a: Pt, b: Pt, n = 6): Pt[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as Pt);
const circlePts = (cx: number, cy: number, r: number, n = 16): Pt[] => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r] as Pt);
/** keep the first `k` (0–1) of a polyline's length: a stroke being written */
function partial(pts: Pt[], k: number): Pt[] {
  if (k >= 1 || pts.length < 2) return pts;
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const goal = L[L.length - 1] * k, out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= goal) { out.push(pts[i]); continue; }
    const u = (goal - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
    out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]);
    break;
  }
  return out;
}
type InkOpts = { seed?: number; w?: number; c?: string; fill?: string; close?: boolean; amp?: number; draw?: number; opacity?: number };
function ink(pts: Pt[], o: InkOpts = {}): string {
  const { seed = 1, w: sw = 7, c = C.ink, fill = "none", close = false, amp = 1.8, draw, opacity } = o;
  if (draw != null && draw <= 0) return "";
  let P: Pt[] = pts.map((p, i) => [p[0] + J(seed + i * 3.1, BOIL, amp), p[1] + J(seed + i * 5.7 + 1, BOIL, amp)]);
  const drawing = draw != null && draw < 1;
  if (drawing) P = partial(close ? [...P, P[0]] : P, draw!);
  const d = P.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join(" ") + (close && !drawing ? " Z" : "");
  return `<path d="${d}" fill="${drawing ? "none" : fill}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${opacity != null ? ` opacity="${Math.max(0, opacity).toFixed(3)}"` : ""}/>`;
}
const circle = (cx: number, cy: number, r: number, o: InkOpts = {}) => ink(circlePts(cx, cy, r, Math.max(12, Math.round(r / 3))), { seed: 3, ...o, close: true, amp: Math.min(2, r * 0.06) });
const g = (body: string, tf = "", opacity?: number) => (body ? `<g${tf ? ` transform="${tf}"` : ""}${opacity != null && opacity < 1 ? ` opacity="${Math.max(0, opacity).toFixed(3)}"` : ""}>${body}</g>` : "");

/* text as glyph outlines (usvg cannot load our fonts): `hand` = Caveat Bold, `cut` = Bricolage 800 / width 75 */
type Font = "hand" | "cut";
const GL = GLYPHS as unknown as Record<Font, { upm: number; glyphs: Record<string, [number, string]> }>;
let USED: Set<string> = new Set();
const gid = (f: Font, ch: string) => `${f[0]}${ch.codePointAt(0)}`;
function measure(s: string, size: number, font: Font) {
  const F = GL[font]; let a = 0;
  for (const ch of s) a += (F.glyphs[ch] ?? F.glyphs[" "])[0];
  return (a * size) / F.upm;
}
type TxtOpts = { font?: Font; anchor?: "start" | "middle" | "end"; fill?: string; opacity?: number; tracking?: number };
function txt(s: string, x: number, y: number, size: number, o: TxtOpts = {}): string {
  const { font = "hand", anchor = "middle", fill = C.ink, opacity, tracking = 0 } = o;
  const F = GL[font], k = size / F.upm;
  const width = measure(s, size, font) + tracking * size * Math.max(0, [...s].length - 1);
  const x0 = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
  let adv = 0, uses = "";
  for (const ch of s) {
    const gl = F.glyphs[ch] ?? F.glyphs[" "];
    if (ch !== " " && gl[1]) { USED.add(`${font}:${ch}`); uses += `<use xlink:href="#${gid(font, ch)}" x="${adv.toFixed(0)}"/>`; }
    adv += gl[0] + tracking * F.upm;
  }
  return g(`<g transform="translate(${f1(x0)} ${f1(y)}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})" fill="${fill}">${uses}</g>`, "", opacity);
}
const glyphDefs = () => {
  let d = "";
  for (const key of USED) { const [font, ch] = [key.slice(0, key.indexOf(":")) as Font, key.slice(key.indexOf(":") + 1)]; d += `<path id="${gid(font, ch)}" d="${GL[font].glyphs[ch][1]}"/>`; }
  return `<defs>${d}</defs>`;
};
/** handwriting on the page (it trembles with the boil); `hl` = a highlighter stroke behind it */
function hand(s: string, x: number, y: number, o: { size?: number; c?: string; anchor?: "start" | "middle" | "end"; rot?: number; opacity?: number; hl?: string } = {}) {
  const { size = 54, c = C.ink, anchor = "middle", rot = 0, opacity = 1, hl } = o;
  const r = rot + J(x + y, BOIL, 0.6);
  let body = "";
  if (hl) {
    const ww = measure(s, size, "hand") + 22, x0 = anchor === "middle" ? x - ww / 2 : anchor === "end" ? x - ww + 11 : x - 11;
    body += `<rect x="${f1(x0)}" y="${f1(y - size * 0.5)}" width="${f1(ww)}" height="${f1(size * 0.58)}" rx="6" fill="${hl}" opacity="0.85"/>`;
  }
  body += txt(s, x, y, size, { font: "hand", anchor, fill: c });
  return g(body, `rotate(${r.toFixed(2)} ${f1(x)} ${f1(y)})`, opacity);
}
const cut = (s: string, x: number, y: number, size: number, fill: string, o: { anchor?: "start" | "middle" | "end"; opacity?: number } = {}) =>
  txt(s, x, y, size, { font: "cut", anchor: o.anchor ?? "middle", fill, opacity: o.opacity, tracking: -0.01 });

/* the little guy (feet at x, y), port of <Guy> */
type Pose = { lean?: number; armL?: number; armR?: number; legL?: number; legR?: number; rot?: number; hip?: number; tilt?: number; mood?: "smile" | "sad" | "o" | "flat" };
type Joints = { hip: Pt; sh: Pt; head: Pt; handL: Pt; handR: Pt; footL: Pt; footR: Pt; R: number };
const LEG = 58, BODY = 64, ARM = 50, HEAD = 24;
function joints(p: Pose): Joints {
  const hip: Pt = [0, -LEG + (p.hip ?? 0)], lean = rad(p.lean ?? 0);
  const sh: Pt = [hip[0] + Math.sin(lean) * BODY, hip[1] - Math.cos(lean) * BODY];
  const head: Pt = [sh[0] + Math.sin(lean) * (HEAD + 9), sh[1] - Math.cos(lean) * (HEAD + 9)];
  const limb = (o: Pt, a: number, L: number): Pt => [o[0] + Math.sin(rad(a)) * L, o[1] + Math.cos(rad(a)) * L];
  return { hip, sh, head, handL: limb(sh, p.armL ?? -12, ARM), handR: limb(sh, p.armR ?? 12, ARM), footL: limb(hip, p.legL ?? -8, LEG), footR: limb(hip, p.legR ?? 8, LEG), R: HEAD };
}
function guy(x: number, y: number, o: { s?: number; pose: Pose; dir?: 1 | -1; hero?: boolean; c?: string; seed?: number; opacity?: number; props?: (j: Joints) => string }) {
  const { s = 1, pose, dir = 1, hero, c = C.ink, seed = 7, opacity = 1, props } = o;
  const j = joints(pose), [hx, hy] = j.head, mood = pose.mood ?? "flat";
  const face =
    circle(hx, hy, HEAD, { seed: seed + 3, c, w: 7, fill: hero ? C.hl : C.paper }) +
    `<circle cx="${f1(hx + 5)}" cy="${f1(hy - 4)}" r="3.4" fill="${c}"/><circle cx="${f1(hx + 15)}" cy="${f1(hy - 4)}" r="3.4" fill="${c}"/>` +
    (mood === "smile" ? ink([[hx + 2, hy + 7], [hx + 9, hy + 12], [hx + 17, hy + 7]], { seed: seed + 4, c, w: 3.5, amp: 0.6 }) : "") +
    (mood === "sad" ? ink([[hx + 2, hy + 12], [hx + 9, hy + 7], [hx + 17, hy + 12]], { seed: seed + 4, c, w: 3.5, amp: 0.6 }) : "") +
    (mood === "o" ? `<circle cx="${f1(hx + 10)}" cy="${f1(hy + 10)}" r="4" fill="none" stroke="${c}" stroke-width="3"/>` : "") +
    (mood === "flat" ? ink([[hx + 4, hy + 10], [hx + 16, hy + 10]], { seed: seed + 4, c, w: 3.5, amp: 0.5 }) : "");
  const body =
    ink([j.footL, j.hip, j.footR], { seed, c, w: 8 }) + ink(seg(j.hip, j.sh, 3), { seed: seed + 1, c, w: 8 }) + ink([j.handL, j.sh, j.handR], { seed: seed + 2, c, w: 8 }) +
    g(face, `rotate(${pose.tilt ?? 0} ${f1(hx)} ${f1(hy)})`) + (props ? props(j) : "");
  return g(body, `translate(${f1(x)} ${f1(y)}) scale(${dir * s} ${s}) rotate(${pose.rot ?? 0})`, opacity);
}
const POSE = {
  stand: (t: number, k = 0): Pose => ({ armL: -10 + Math.sin(t * 1.9 + k) * 4, armR: 12 + Math.sin(t * 1.9 + k + 1) * 4, legL: -7, legR: 7 }),
  walk: (ph: number): Pose => ({ legL: 27 * Math.sin(ph), legR: -27 * Math.sin(ph), armL: -26 * Math.sin(ph), armR: 26 * Math.sin(ph), lean: 4 }),
  cheer: (t: number): Pose => ({ armL: -155 + 12 * Math.sin(t * 13), armR: 155 - 12 * Math.sin(t * 13), legL: -13, legR: 13, mood: "smile" }),
  desk: (slump: number): Pose => ({ hip: 22, legL: 60, legR: 52, armL: 70 - slump * 30, armR: 80 - slump * 30, lean: 8 + slump * 26, tilt: slump * 18, mood: slump > 0.4 ? "sad" : "flat" }),
};
const bob = (ph: number, a = 6) => -Math.abs(Math.sin(ph)) * a;

const FONTS = `
@font-face { font-family: "BricolageCut"; src: url("${staticFile("fonts/BricolageCut.ttf")}"); }
@font-face { font-family: "Instrument"; src: url("${staticFile("fonts/InstrumentSerif-Italic-latin.ttf")}"); font-style: italic; }
@font-face { font-family: "JBMono"; src: url("${staticFile("fonts/JetBrainsMono-latin.ttf")}"); }`;
const abs = (left: number, top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left, top, ...extra });
const display = (size: number, c = C.ink): React.CSSProperties => ({ fontFamily: "BricolageCut", fontSize: size, lineHeight: 0.94, textTransform: "uppercase", color: c, letterSpacing: "-0.01em" });


/* ================================================================== paper standees */
const VB = 150;        // drawing units (SVG viewBox) per world unit
const TPX = 3;         // texture pixels per drawing unit
/* the cut: a white margin around whatever is drawn (dilated alpha), and the blank paper back (margin only) */
const CUT = (id: string, back: boolean) =>
  `<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%"><feMorphology operator="dilate" radius="9" in="SourceAlpha" result="d"/>` +
  `<feFlood flood-color="${back ? C.back : C.card}"/><feComposite in2="d" operator="in" result="m"/>` +
  (back ? "" : `<feMerge><feMergeNode in="m"/><feMergeNode in="SourceGraphic"/></feMerge>`) + `</filter>`;
const TEX = new Map<string, { f: string; b: string }>();
function texture(key: string, body: () => string, wv: number, hv: number) {
  const hitTex = TEX.get(key);
  if (hitTex) return hitTex;
  USED = new Set();
  const inner = body();
  const tw = Math.min(1024, Math.round(wv * TPX)), th = Math.round((hv * tw) / wv);
  const mk = (back: boolean) =>
    "data:image/svg+xml;utf8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${tw}" height="${th}" viewBox="0 0 ${f1(wv)} ${f1(hv)}">${glyphDefs()}${CUT("c", back)}` +
      `<g transform="translate(0 ${f1(hv)}) scale(1 -1)"><g filter="url(#c)">${inner}</g></g></svg>`);
  const out = { f: mk(false), b: mk(true) };
  if (TEX.size > 400) TEX.clear();
  TEX.set(key, out);
  return out;
}
type SD = { name: string; w: number; h: number; x: number; z: number; y?: number; ry?: number; tilt?: number; k: number; mode?: "hinge" | "scale"; state?: string; body: (wv: number, hv: number) => string };
function Standee({ d }: { d: SD }) {
  if (d.k <= 0.01 && !(REVEAL && d.mode !== "scale")) return null;
  const wv = d.w * VB, hv = d.h * VB;
  const stamp = `${BOIL}-${d.state ?? ""}`;
  const tex = texture(`${d.name}:${stamp}`, () => d.body(wv, hv), wv, hv);
  const hinge = d.mode === "scale" ? 0 : (1 - Math.max(0, d.k)) * Math.PI * 0.49;
  const s = d.mode === "scale" ? Math.max(0.001, d.k) : 1;
  return (
    <Entity transform={Transform.fromXyz(d.x, d.y ?? 0, d.z).withRotation(Quat.fromEuler("XYZ", 0, d.ry ?? 0, 0))}>
      <Entity transform={Transform.fromXyz(0, 0, 0).withRotation(Quat.fromEuler("XYZ", hinge, 0, d.tilt ?? 0)).withScale([s, s, s])}>
        <Mesh3d allowOverlap key={`${d.name}-f-${stamp}`} name={`${d.name}-f-${stamp}`} allowOverlap transform={Transform.fromXyz(0, d.h / 2, 0.004)}>
          <Cuboid half_size={[d.w / 2, d.h / 2, 0.002]} />
          <StandardMaterial base_color="#FFFFFF" base_color_texture={tex.f} alpha_mode={{ Mask: 0.5 }} perceptual_roughness={0.92} />
        </Mesh3d>
        <Mesh3d allowOverlap key={`${d.name}-b-${stamp}`} name={`${d.name}-b-${stamp}`} allowOverlap transform={Transform.fromXyz(0, d.h / 2, -0.004)}>
          <Cuboid half_size={[d.w / 2, d.h / 2, 0.002]} />
          <StandardMaterial base_color="#FFFFFF" base_color_texture={tex.b} alpha_mode={{ Mask: 0.5 }} perceptual_roughness={0.95} />
        </Mesh3d>
      </Entity>
    </Entity>
  );
}
const M = ({ c, r = 0.6, m = 0 }: { c: string; r?: number; m?: number }) => <StandardMaterial base_color={c} perceptual_roughness={r} metallic={m} />;
const q = (b: number) => Math.round(b * 12) / 12; // a drawing progress, quantised so textures repeat

/* ------------------------------------------------------------------ drawing helpers (drawing units, y down) */
const cutTxt = (s: string, x: number, y: number, size: number, fill = C.ink, anchor: "start" | "middle" | "end" = "middle") => txt(s, x, y, size, { font: "cut", anchor, fill, tracking: -0.01 });
/** a figure filling a standee: feet at the bottom centre */
const fig = (wv: number, hv: number, o: Parameters<typeof guy>[2]) => guy(wv / 2, hv - 10, o);
const tie = (j: Joints) => ink([[j.sh[0] - 2, j.sh[1] + 4], [j.sh[0] + 6, j.sh[1] + 30], [j.sh[0] - 1, j.sh[1] + 38], [j.sh[0] - 8, j.sh[1] + 30]], { seed: 77, w: 4, c: C.red, fill: C.red, close: true, amp: 0.5 });
const crown = (j: Joints) => { const [x, y] = j.head; return ink([[x - 20, y - 18], [x - 22, y - 46], [x - 9, y - 32], [x, y - 52], [x + 9, y - 32], [x + 22, y - 46], [x + 20, y - 18]], { seed: 78, w: 5, c: C.ink, fill: C.gold, close: true, amp: 0.6 }); };
const gradCap = (seed: number) => (j: Joints) => {
  const [x, y] = j.head;
  return ink([[x - 34, y - 26], [x, y - 40], [x + 34, y - 26], [x, y - 14]], { seed, w: 5, fill: C.ink, close: true, amp: 0.5 }) +
    ink([[x + 4, y - 27], [x + 26, y - 20], [x + 28, y - 2]], { seed: seed + 1, w: 3.5, c: C.gold, amp: 0.4 });
};
const bubble = (wv: number, hv: number, tail: "left" | "right" | "none", seed: number, fill = "#FFFFFF") => {
  const pad = 14, bh = hv - (tail === "none" ? pad : 46);
  const pts: Pt[] = [[pad + 20, pad], [wv - pad - 20, pad], [wv - pad, pad + 20], [wv - pad, bh - 20], [wv - pad - 20, bh]];
  if (tail === "right") pts.push([wv * 0.72, bh], [wv * 0.82, hv - pad], [wv * 0.6, bh]);
  if (tail === "left") pts.push([wv * 0.4, bh], [wv * 0.18, hv - pad], [wv * 0.28, bh]);
  pts.push([pad + 20, bh], [pad, bh - 20], [pad, pad + 20]);
  return ink(pts, { seed, w: 5, fill, close: true, amp: 1.2 });
};
const lines = (x: number, y: number, n: number, len: number, gap: number, seed: number, k = 1) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const kk = clamp01(k * n - i);
    if (kk <= 0) break;
    s += ink(seg([x, y + i * gap], [x + len * (0.6 + hash(seed + i) * 0.4), y + i * gap], 4), { seed: seed + i, w: 3.5, c: C.pencil, amp: 0.8, draw: kk });
  }
  return s;
};
const strike = (x0: number, x1: number, y: number, seed: number, k: number) => ink(seg([x0, y + 4], [x1, y - 8], 5), { seed, w: 7, c: C.red, draw: k });
const tick = (x: number, y: number, seed: number, k: number, c = "#18A57A") => ink([[x, y], [x + 16, y + 18], [x + 46, y - 22]], { seed, w: 8, c, draw: k });
const FOV = 36;

let REVEAL = false; // used by the standee kit (folded standees stay drawn while true); always false here
type V3 = [number, number, number];


/* ================================================================== cues (by word) */
const CUE = {
  expert: w("hook", "expert."), not: w("hook", "not"),
  rule: w("book", "rule:"), y2008: w("book", "2008"), number: w("book", "number:"), y1993: w("book", "1993"), violin: w("book", "violin"), berlin: w("book", "Berlin."),
  best: w("study", "best"), tenS: w("study", "ten"), age: w("study", "age"),
  average: w("avg", "average."), half: w("avg", "Half"), reached: w("avg", "reached"),
  masters: w("masters", "masters."), promising: w("masters", "promising."), pianists: w("masters", "pianists"), thirty: w("masters", "thirty,"), twentyK: w("masters", "twenty"), more: w("masters", "more."),
  beatles: w("beatles", "Beatles,"), tenB: w("beatles", "ten"), hamburg: w("beatles", "Hamburg."), biographer: w("beatles", "biographer"), eleven: w("beatles", "eleven"), gig: w("beatles", "gig"), isnt: w("beatles", "isn't"),
  kind: w("kind", "kind"), alone: w("kind", "alone,"), past: w("kind", "past"), feedback: w("kind", "feedback"),
  y2014: w("meta", "2014"), elevenK: w("meta", "eleven"), fifth: w("meta", "fifth"), music: w("meta", "music."), school: w("meta", "school,"), four: w("meta", "four"),
  progress: w("school", "progress."), outHere: w("school", "Out"), kindH: w("school", "kind"), counts: w("school", "counts."),
  skip: w("do", "skip"), reread: w("do", "rereading."), twentyM: w("do", "twenty"), minutes: w("do", "minutes"), wrong: w("do", "wrong,"), check: w("do", "check"),
  ericsson: w("loop", "Ericsson"), magic: w("loop", "magic"), tenL: w("loop", "ten"), so: w("loop", "So"), counting: w("loop", "counting"),
};

/* ================================================================== layout (world units; the shelf top at y = 0.45) */
const SHELF_Y = 0.45;
const CTR = { x: 0, y: 1.98, z: 0, w: 2.3, h: 0.66, d: 0.22 };     // the hour counter's housing (centre)
const DRUM = { s: 0.36, d: 0.15, gap: 0.045, n: 5 };                   // its digit drums
const TAG = { x: 0, z: 0.18, w: 2.3, h: 0.32 };                      // the paper tag hanging under the counter
/* the counter sits low (under the title) in the hook and at the loop seam, high in between */
const CY_LOW = 1.3, CY_HIGH = 1.98;
const ctrY = (t: number) => lerp(CY_LOW, CY_HIGH, ease.inOut3(ramp(t, B("book") - 0.35, 0.6)) * (1 - ease.inOut3(ramp(t, CUE.so - 0.3, 0.6))));
let CY = CY_LOW;
const BAND = { x: 0, y: 0.6, z: 0.5 };                    // where the cards stand, in front of the figures
const KICKERS = [
  { text: "Where it comes from", from: B("book") + 0.05, to: B("study") },
  { text: "Berlin · 1993", from: B("study") + 0.05, to: B("masters") },
  { text: "At 20", from: B("masters") + 0.05, to: CUE.pianists - 0.1 },
  { text: "Top pianists", from: CUE.pianists, to: B("beatles") },
  { text: "The Beatles", from: B("beatles") + 0.05, to: B("kind") },
  { text: "What they measured", from: B("kind") + 0.05, to: B("meta") },
  { text: "2014 review", from: B("meta") + 0.05, to: B("school") },
  { text: "Out here", from: CUE.outHere, to: B("do") },
  { text: "Tonight", from: B("do") + 0.05, to: B("loop") },
  { text: "Ericsson, 2016", from: B("loop") + 0.05, to: CUE.so - 0.1 },
];

/* ================================================================== the hour counter: a housing, a plate, five digit drums that roll (about X) */
const COUNT: [number, string][] = [
  [-10, "10000"], [0.3, "10000"],                       // frame 0 = the last frame; a spin opens the reel
  [CUE.twentyK - 0.05, "20000"], [CUE.tenB - 0.05, "10000"], [CUE.eleven - 0.05, "01100"],
  [B("kind") - 0.1, "10000"], [CUE.twentyM - 0.05, "00020"], [CUE.tenL - 0.05, "10000"],
];
const unitAt = (t: number) => (t >= CUE.twentyM - 0.05 && t < CUE.tenL - 0.05 ? "MINUTES" : "HOURS");
const ROLL = 0.42;
/** per drum: the events that change its digit (the opening spin rolls every drum) */
const DRUM_EV: [number, string][][] = Array.from({ length: DRUM.n }, (_, i) => {
  const ev: [number, string][] = [];
  COUNT.forEach(([at, s], j) => {
    const d = s[i], prev = ev.length ? ev[ev.length - 1][1] : null;
    if (j === 0 || j === 1 || d !== prev) ev.push([at + (j === 1 ? i * 0.07 : (DRUM.n - 1 - i) * 0.05), d]);
  });
  return ev;
});
const drumFace = (v: string, flip: boolean) => (wv: number, hv: number) => {
  const inner = `<rect x="0" y="0" width="${f1(wv)}" height="${f1(hv)}" fill="#24201C"/>` +
    ink(seg([4, hv * 0.5], [wv - 4, hv * 0.5], 4), { seed: 811, w: 1.5, c: "#3A342E", amp: 0.2 }) +
    cut(v, wv / 2, hv / 2 + 21, 58, "#FFF6E0");
  return flip ? `<g transform="translate(${f1(wv)} 0) scale(-1 1)">${inner}</g>` : inner;
};
const drumX = (i: number) => CTR.x - ((DRUM.n - 1) / 2) * (DRUM.s + DRUM.gap) + i * (DRUM.s + DRUM.gap);
function Drum({ i, t }: { i: number; t: number }) {
  const ev = DRUM_EV[i];
  let turns = 1;
  ev.forEach(([at]) => { turns += ease.inOut3(ramp(t, at, ROLL)); });
  const faceVal = (face: number) => { let v = ""; ev.forEach(([at, val], j) => { if (j % 2 === face && t >= at - 0.05) v = val; }); return v; };
  const faces = [faceVal(0), faceVal(1)].map((v, face) => {
    if (!v) return null;
    const ws = DRUM.s * VB, tex = texture(`drum:${v}:${face}`, () => drumFace(v, face === 1)(ws, ws), ws, ws);
    return (
      <Mesh3d allowOverlap key={`df${face}-${v}`} name={`drum${i}-f${face}-${v}`} transform={Transform.fromXyz(0, 0, face === 0 ? DRUM.d / 2 + 0.003 : -DRUM.d / 2 - 0.003)}>
        <Cuboid half_size={[DRUM.s / 2 - 0.012, DRUM.s / 2 - 0.012, 0.002]} />
        <StandardMaterial base_color="#FFFFFF" base_color_texture={tex.f} perceptual_roughness={0.7} />
      </Mesh3d>
    );
  });
  return (
    <Entity transform={Transform.fromXyz(drumX(i), CY - 0.06, CTR.z + CTR.d / 2 + DRUM.d / 2 - 0.04).withRotation(Quat.fromEuler("XYZ", -turns * Math.PI, 0, 0))}>
      <Mesh3d allowOverlap name={`drum${i}-body`}><Cuboid half_size={[DRUM.s / 2, DRUM.s / 2, DRUM.d / 2]} /><M c="#2C2622" r={0.5} /></Mesh3d>
      {faces}
    </Entity>
  );
}
function Counter({ t }: { t: number }) {
  const unit = unitAt(t);
  const wv = CTR.w * VB, hv = CTR.h * VB;
  const plate = texture(`plate:${BOIL}:${unit}`, () => {
    let s = ink([[5, 5], [wv - 5, 5], [wv - 5, hv - 5], [5, hv - 5]], { seed: 800, w: 4, c: "#5A3A22", fill: "#F2E6C8", close: true, amp: 0.4 });
    s += cut(`${unit} OF PRACTICE`, wv / 2, 24, 20, "#5A3A22");
    for (let i = 0; i < DRUM.n; i++) {
      const x = (drumX(i) - CTR.x + CTR.w / 2) * VB, y = hv / 2 + 0.06 * VB;
      s += `<rect x="${f1(x - DRUM.s * VB / 2 - 4)}" y="${f1(y - DRUM.s * VB / 2 - 4)}" width="${f1(DRUM.s * VB + 8)}" height="${f1(DRUM.s * VB + 8)}" rx="4" fill="#3B2B1E"/>`;
    }
    return s;
  }, wv, hv);
  return (
    <>
      <Mesh3d allowOverlap name="ctr-box" transform={Transform.fromXyz(CTR.x, CY, CTR.z)}><Cuboid half_size={[CTR.w / 2 + 0.06, CTR.h / 2 + 0.06, CTR.d / 2]} /><M c="#6B452A" r={0.55} /></Mesh3d>
      <Mesh3d allowOverlap key={`plate-${unit}`} name={`ctr-plate-${unit}`} transform={Transform.fromXyz(CTR.x, CY, CTR.z + CTR.d / 2 + 0.003)}>
        <Cuboid half_size={[CTR.w / 2, CTR.h / 2, 0.002]} />
        <StandardMaterial base_color="#FFFFFF" base_color_texture={plate.f} perceptual_roughness={0.85} />
      </Mesh3d>
      {Array.from({ length: DRUM.n }, (_, i) => <Drum key={i} i={i} t={t} />)}
      {/* a small brass crank on the side */}
      <Mesh3d allowOverlap name="crank" transform={Transform.fromXyz(CTR.x + CTR.w / 2 + 0.1, CY, CTR.z).withRotation(Quat.fromEuler("XYZ", 0, 0, Math.PI / 2))}><Cylinder radius={0.06} half_height={0.05} /><M c="#C9A04A" r={0.35} m={0.6} /></Mesh3d>
    </>
  );
}

/* ================================================================== the tag under the counter: one short line per idea */
type TagSpec = { from: number; to: number; id: string; lines: (t: number) => [string, string?][]; strike?: number };
const TAGS: TagSpec[] = [
  { id: "expert", from: CUE.expert - 0.05, to: B("book") - 0.15, lines: () => [["= expert?"]], strike: CUE.not },
  { id: "y2008", from: CUE.y2008 - 0.1, to: CUE.number - 0.1, lines: () => [["the rule: a 2008 bestseller"]] },
  { id: "y1993", from: CUE.y1993 - 0.1, to: B("study") - 0.1, lines: () => [["the number: a 1993 study,"], ["violin students, Berlin", "s"]] },
  { id: "best", from: CUE.best - 0.05, to: CUE.half - 0.1, lines: () => [["the best group,"], ["average by age 20", "s"]] },
  { id: "half", from: CUE.half - 0.05, to: B("masters") - 0.1, lines: () => [["half of them: under 10,000", "r"]] },
  { id: "prom", from: CUE.promising - 0.1, to: CUE.twentyK - 0.1, lines: () => [["at 20: promising,"], ["not masters", "s"]] },
  { id: "pian", from: CUE.twentyK - 0.1, to: B("beatles") - 0.1, lines: () => [["top pianists: about age 30,"], ["20,000 h or more", "s"]] },
  { id: "beat", from: CUE.beatles - 0.05, to: CUE.biographer - 0.1, lines: () => [["the book's Beatles estimate:"], ["Hamburg", "s"]] },
  { id: "bio", from: CUE.biographer - 0.05, to: CUE.gig - 0.15, lines: () => [["a biographer's count", "g"]] },
  { id: "skip", from: CUE.skip - 0.05, to: CUE.twentyM - 0.1, lines: () => [["1 hour of rereading"]], strike: CUE.skip + 0.25 },
  { id: "min", from: CUE.twentyM - 0.05, to: B("loop") - 0.15, lines: () => [["on what you get wrong"]] },
  { id: "magic", from: CUE.magic - 0.05, to: CUE.so - 0.1, lines: () => [["nothing magic about it"]] },
];
function Tag({ t }: { t: number }) {
  const spec = TAGS.find((s) => t >= s.from && t < s.to + 0.2);
  if (!spec) return null;
  const k = pop(t, spec.from, 0.3) * (1 - ease.inOut3(ramp(t, spec.to, 0.2)));
  if (k <= 0.01) return null;
  const st = spec.strike != null ? q(ramp(t, spec.strike, 0.3)) : 0;
  const L = spec.lines(t);
  const h = L.length > 1 ? TAG.h + 0.12 : TAG.h;
  return <Standee key={`tag-${spec.id}`} d={{ name: `tag-${spec.id}`, w: TAG.w, h, x: TAG.x, y: CY - CTR.h / 2 - 0.08 - h, z: TAG.z, tilt: -0.015, mode: "scale", k, state: `${st}`, body: (wv, hv) => {
    let s = ink([[10, 10], [wv - 10, 10], [wv - 10, hv - 10], [10, hv - 10]], { seed: 830, w: 3, fill: "#FFFDF4", close: true, amp: 0.5 });
    s += `<circle cx="${f1(wv / 2)}" cy="18" r="5" fill="#8A7A60"/>`;
    L.forEach(([line, style], i) => {
      const y = L.length > 1 ? 42 + i * 28 : hv / 2 + 11;
      const c = style === "r" ? C.red : style === "g" ? "#127E5E" : style === "s" ? C.pencil : C.ink;
      s += hand(line, wv / 2, y, { size: style === "s" ? 24 : 30, c });
    });
    if (st > 0) { const ww = measure(L[0][0], 30, "hand"); s += strike(wv / 2 - ww / 2 - 6, wv / 2 + ww / 2 + 6, hv / 2 + 4, 840, st); }
    return s;
  } }} />;
}

/* ================================================================== the red stamp on "average." */
function Stamp({ t }: { t: number }) {
  const k = pop(t, CUE.average - 0.05, 0.3) * (1 - ease.inOut3(ramp(t, B("masters") - 0.3, 0.25)));
  if (k <= 0.01) return null;
  return <Standee key="stamp" d={{ name: "stamp", w: 1.5, h: 0.46, x: CTR.x + 0.25, y: CY - 0.3, z: CTR.z + 0.42, tilt: 0.14, mode: "scale", k, state: "a", body: (wv, hv) =>
    ink([[8, 8], [wv - 8, 8], [wv - 8, hv - 8], [8, hv - 8]], { seed: 850, w: 7, c: C.red, fill: "#FBEFE6", close: true, amp: 0.8 }) + cut("AVERAGE", wv / 2, hv / 2 + 18, 52, C.red) }} />;
}

/* ================================================================== ten violin students on the shelf (half of them turn grey on "Half") */
const GREY = [1, 3, 4, 7, 8];
const violin = (grey: boolean) => (j: Joints) => {
  const c = grey ? "#A8A29A" : "#8A4A22";
  const [x, y] = j.sh;
  return ink(circlePts(x + 22, y + 16, 13, 12), { seed: 860, w: 4, c: grey ? "#8C867E" : "#5A2E14", fill: c, close: true, amp: 0.4 }) +
    ink([[x + 6, y + 4], [x + 52, y + 34]], { seed: 861, w: 3, c: grey ? "#8C867E" : "#5A2E14", amp: 0.3 });
};
function Violinists({ t }: { t: number }) {
  const out = 1 - ease.inOut3(ramp(t, B("beatles") - 0.35, 0.3));
  if (t < CUE.violin - 0.1 || out <= 0.01) return null;
  const greyOn = t >= CUE.half - 0.05;
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const k = pop(t, CUE.violin - 0.05 + i * 0.05, 0.35) * out;
        if (k <= 0.01) return null;
        const grey = greyOn && GREY.includes(i);
        const ph = t * 2.2 + i * 0.7;
        return <Standee key={`v${i}`} d={{ name: `v${i}`, w: 0.4, h: 0.74, x: -1.0 + i * 0.222, y: SHELF_Y + 0.02, z: 0.22, mode: "hinge", k, state: `${+grey}-${Math.floor(ph * 2) % 2}`, body: (wv, hv) =>
          fig(wv, hv, { s: 0.78, pose: { armL: -40, armR: 60 + (Math.floor(ph * 2) % 2) * 12, legL: -6, legR: 6, mood: grey ? "flat" : "smile" }, c: grey ? "#9A948C" : C.ink, seed: 870 + i, props: violin(grey) }) }} />;
      })}
    </>
  );
}

/* ================================================================== the metronome on the left of the shelf: a steady swing all reel */
function Metronome({ t }: { t: number }) {
  const a = Math.sin(t * Math.PI * 1.6) * 0.42;      // 0.8 swings a second
  const X = -1.32, Y = SHELF_Y;
  return (
    <>
      <Mesh3d allowOverlap name="met-body" transform={Transform.fromXyz(X, Y + 0.24, 0.3)}><Cuboid half_size={[0.12, 0.24, 0.09]} /><M c="#5A3A22" r={0.5} /></Mesh3d>
      <Mesh3d allowOverlap name="met-face" transform={Transform.fromXyz(X, Y + 0.27, 0.392)}><Cuboid half_size={[0.07, 0.17, 0.003]} /><M c="#E8D9B4" r={0.7} /></Mesh3d>
      <Entity transform={Transform.fromXyz(X, Y + 0.1, 0.4).withRotation(Quat.fromEuler("XYZ", 0, 0, a))}>
        <Mesh3d allowOverlap name="met-arm" transform={Transform.fromXyz(0, 0.22, 0)}><Cuboid half_size={[0.008, 0.22, 0.006]} /><M c="#2A2420" r={0.4} m={0.3} /></Mesh3d>
        <Mesh3d allowOverlap name="met-weight" transform={Transform.fromXyz(0, 0.3, 0)}><Cuboid half_size={[0.03, 0.025, 0.012]} /><M c="#C9A04A" r={0.35} m={0.6} /></Mesh3d>
      </Entity>
    </>
  );
}

/* ================================================================== the cards in front: gig, practice, chart, rule, tonight */
function Card({ t, id, from, to, w: cw = 2.2, h = 1.1, body, state = "" }: { t: number; id: string; from: number; to: number; w?: number; h?: number; body: (wv: number, hv: number) => string; state?: string }) {
  const k = pop(t, from, 0.4) * (1 - ease.inOut3(ramp(t, to, 0.3)));
  if (k <= 0.01) return null;
  return <Standee key={id} d={{ name: id, w: cw, h, x: BAND.x + 0.04, y: BAND.y, z: BAND.z, tilt: 0.012, mode: "hinge", k, state, body }} />;
}
const frame = (wv: number, hv: number, seed: number) => ink([[12, 12], [wv - 12, 12], [wv - 12, hv - 12], [12, hv - 12]], { seed, w: 5, fill: "#FFFFFF", close: true, amp: 0.8 });
const headBar = (wv: number, a: string, c: string, seed: number) => ink([[12, 12], [wv - 12, 12], [wv - 12, 56], [12, 56]], { seed, w: 4, fill: c, close: true, amp: 0.5 }) + cut(a, 30, 46, 30, "#FFFFFF", { anchor: "start" });
function Cards({ t }: { t: number }) {
  const ticks = [CUE.alone, CUE.past, CUE.feedback].map((a) => q(ramp(t, a + 0.1, 0.35)));
  const bars = [q(ease.out3(ramp(t, CUE.fifth - 0.05, 0.6))), q(ease.out3(ramp(t, CUE.four - 0.05, 0.5)))];
  const rule = ramp(t, CUE.outHere - 0.2, 0.4), re = ease.inOut3(rule), side = re >= 0.5 ? 1 : 0;
  const todo = [q(ramp(t, CUE.skip + 0.15, 0.3)), q(ramp(t, CUE.wrong, 0.35)), q(ramp(t, CUE.check + 0.1, 0.35))];
  return (
    <>
      <Card t={t} id="gig" from={CUE.gig - 0.15} to={B("kind") - 0.35} w={1.7} h={1.0} state={`${+(t >= CUE.isnt - 0.05)}`} body={(wv, hv) => {
        let s = frame(wv, hv, 900) + headBar(wv, "ON STAGE", C.pencil, 901);
        s += hand("a gig", wv / 2 - 60, 98, { size: 40 });
        if (t >= CUE.isnt - 0.05) s += hand("isn't practice", wv / 2, 136, { size: 36, c: C.red });
        return s;
      }} />
      <Card t={t} id="kind" from={B("kind") - 0.1} to={B("meta") - 0.3} state={ticks.join("-")} body={(wv, hv) => {
        let s = frame(wv, hv, 910) + headBar(wv, "THE PRACTICE THEY MEASURED", C.teal, 911);
        ["alone", "just past what you can do", "feedback on every mistake"].forEach((line, i) => {
          const y = 88 + i * 28;
          s += hand(line, 62, y, { size: 24, anchor: "start", opacity: ticks[i] > 0 ? 1 : 0.35 });
          if (ticks[i] > 0) s += g(tick(0, 0, 912 + i, ticks[i]), `translate(22 ${y - 8}) scale(0.62)`);
        });
        return s;
      }} />
      <Card t={t} id="meta" from={B("meta") + 0.4} to={B("school") - 0.3} h={1.1} state={bars.join("-")} body={(wv, hv) => {
        let s = frame(wv, hv, 920) + headBar(wv, "2014 REVIEW · 11,000 PEOPLE", C.ink, 921);
        s += hand("share of the differences explained by practice", wv / 2, 80, { size: 17, c: C.pencil });
        const rows: [string, number, number, string][] = [["music", 21, bars[0], C.teal], ["school", 4, bars[1], C.red]];
        rows.forEach(([lab, pct, k, c], i) => {
          const y = 96 + i * 32, x0 = 100, full = wv - 180;
          s += hand(lab, 24, y + 18, { size: 24, anchor: "start" });
          s += `<rect x="${x0}" y="${y}" width="${f1(full)}" height="24" rx="4" fill="#EFE8D8"/>`;
          if (k > 0) s += `<rect x="${x0}" y="${y}" width="${f1(full * (pct / 100) * k * 3)}" height="24" rx="4" fill="${c}"/>`;
          if (k >= 1) s += cut(`${pct}%`, x0 + full * (pct / 100) * 3 + 12, y + 21, 24, c, { anchor: "start" });
        });
        return s;
      }} />
      <Card t={t} id="rule" from={B("school") - 0.15} to={B("do") - 0.3} w={2.3} h={1.0} state={`${side}`} body={(wv, hv) => {
        let s = frame(wv, hv, 930 + side) + headBar(wv, side ? "OUT HERE" : "AT SCHOOL", side ? "#127E5E" : C.pencil, 932 + side);
        if (!side) { s += cut("MORE HOURS", wv / 2, 108, 44, C.ink); s += hand("= progress", wv / 2, 148, { size: 38, c: C.red }); }
        else { s += cut("THE KIND OF HOUR", wv / 2, 108, 40, C.ink); s += hand("is what counts", wv / 2, 148, { size: 38, c: "#127E5E" }); }
        return s;
      }} />
      <Card t={t} id="todo" from={B("do") - 0.1} to={B("loop") - 0.3} state={todo.join("-")} body={(wv, hv) => {
        let s = frame(wv, hv, 940) + headBar(wv, "TONIGHT", C.amber, 941);
        s += hand("1 hour of rereading", 62, 88, { size: 24, anchor: "start", c: C.pencil });
        if (todo[0] > 0) s += strike(56, 56 + measure("1 hour of rereading", 24, "hand") + 10, 84, 942, todo[0]);
        s += hand("20 min on what you get wrong", 62, 116, { size: 24, anchor: "start", opacity: todo[1] > 0 ? 1 : 0.35 });
        if (todo[1] > 0) s += g(tick(0, 0, 943, todo[1]), "translate(22 108) scale(0.62)");
        s += hand("check every answer", 62, 144, { size: 24, anchor: "start", opacity: todo[2] > 0 ? 1 : 0.35 });
        if (todo[2] > 0) s += g(tick(0, 0, 944, todo[2]), "translate(22 136) scale(0.62)");
        return s;
      }} />
    </>
  );
}

/* ================================================================== the room: backdrop and a wooden shelf */
const BG = { z: -3.2, w: 4.9, y: 1.25 };
function Room() {
  return (
    <>
      <Mesh3d allowOverlap name="bg" transform={Transform.fromXyz(0, BG.y, BG.z)}>
        <Cuboid half_size={[BG.w / 2, (BG.w * 8) / 9, 0.02]} />
        <StandardMaterial base_color="#BDBDBD" base_color_texture={staticFile("art/bg-room.png")} unlit />
      </Mesh3d>
      <Mesh3d allowOverlap name="shelf" transform={Transform.fromXyz(0, SHELF_Y - 0.04, 0.3)}><Cuboid half_size={[1.6, 0.04, 0.32]} /><M c="#6B452A" r={0.55} /></Mesh3d>
      <Mesh3d allowOverlap name="shelf-edge" transform={Transform.fromXyz(0, SHELF_Y - 0.13, 0.6)}><Cuboid half_size={[1.6, 0.06, 0.03]} /><M c="#5A3A22" r={0.55} /></Mesh3d>
    </>
  );
}

/* ================================================================== camera: a few held shots, eased between beats */
type Shot = { look: V3; dist: number; pitch: number; yaw: number };
const S0: Shot = { look: [0, 1.0, 0.2], dist: 8.4, pitch: 5, yaw: 0 };
const SB: Shot = { look: [0, 1.02, 0.2], dist: 8.0, pitch: 4, yaw: 0 };
const SHOTS: [number, Shot][] = [
  [0, S0],
  [B("book") - 0.1, { ...SB, yaw: -3 }],
  [B("study") - 0.1, { ...SB, dist: 7.8, yaw: 2 }],
  [B("masters") - 0.1, { ...SB, yaw: -2 }],
  [B("beatles") - 0.15, { ...SB, dist: 7.7, yaw: 3 }],
  [B("kind") - 0.2, { look: [0, 0.98, 0.4], dist: 7.8, pitch: 5, yaw: -2 }],
  [B("meta") - 0.2, { look: [0, 0.98, 0.4], dist: 7.7, pitch: 5, yaw: 2 }],
  [B("school") - 0.2, { look: [0, 0.98, 0.4], dist: 7.6, pitch: 4, yaw: 0 }],
  [B("do") - 0.2, { ...SB, dist: 7.8, yaw: -3 }],
  [B("loop") - 0.1, SB],
  [CUE.so - 0.2, S0],
];
const MOVE = 0.75;
function cameraAt(t: number): { pos: V3; look: V3 } {
  let cur = SHOTS[0][1];
  for (let i = 1; i < SHOTS.length; i++) {
    const [at, s] = SHOTS[i];
    if (t < at) break;
    const k = ease.inOut3(ramp(t, at, MOVE));
    cur = { look: [lerp(cur.look[0], s.look[0], k), lerp(cur.look[1], s.look[1], k), lerp(cur.look[2], s.look[2], k)], dist: lerp(cur.dist, s.dist, k), pitch: lerp(cur.pitch, s.pitch, k), yaw: lerp(cur.yaw, s.yaw, k) };
  }
  const punch = hit(t, CUE.average, 0.1, 0.6) * 0.06 + hit(t, CUE.half, 0.1, 0.6) * 0.04 + hit(t, CUE.eleven, 0.12, 0.6) * 0.05 + hit(t, CUE.four, 0.12, 0.6) * 0.04 + hit(t, CUE.outHere, 0.12, 0.6) * 0.04 + hit(t, CUE.twentyM, 0.12, 0.6) * 0.04;
  const dist = cur.dist * (1 - punch), pitch = rad(cur.pitch), yaw = rad(cur.yaw + drift(t, 2, 0.6) * 1.2);
  const look = cur.look;
  return { look, pos: [look[0] + dist * Math.sin(yaw) * Math.cos(pitch), look[1] + dist * Math.sin(pitch), look[2] + dist * Math.cos(yaw) * Math.cos(pitch)] };
}

function World({ t }: { t: number }) {
  CY = ctrY(t);
  return (
    <>
      <Room />
      <Counter t={t} />
      <Tag t={t} />
      <Stamp t={t} />
      <Violinists t={t} />
      <Metronome t={t} />
      <Cards t={t} />
    </>
  );
}


/* ================================================================== overlay: captions on paper strips */
type Page = { words: Word[]; lines: Word[][] };
const CAP = { size: 84, hold: 0.5 };
const BREAK_AFTER = new Set(["hook:expert.", "book:bestseller.", "meta:people:", "masters:thirty,"]);
const WEAK_END = new Set(["the", "a", "an", "to", "his", "of", "he", "her", "in", "and", "is", "was", "that", "by", "for", "how", "you"]);
const PHRASE_END = /[.,:;!?…—]["”’]?$/;
const KEYS = new Set(KEYWORDS);
const PAGES_CAP: Page[] = (() => {
  const maxW = SAFE.railX - SAFE.left - 40, gap = CAP.size * 0.24;
  const wordW = (s: string) => measure(s.toUpperCase(), CAP.size, "cut") - 0.01 * CAP.size * Math.max(0, [...s].length - 1);
  const lineW = (ws: Word[]) => ws.reduce((a, x) => a + wordW(x.w), 0) + gap * Math.max(0, ws.length - 1);
  type W2 = Word & { brk: boolean; key: boolean };
  const split = (ws: W2[]): Word[][] | null => {
    if (ws.length === 1 || lineW(ws) <= maxW) return [ws];
    let best = -1, score = Infinity;
    for (let i = 1; i < ws.length; i++) {
      const prev = ws[i - 1].w;
      if (prev.startsWith('"')) continue;
      const a = lineW(ws.slice(0, i)), b = lineW(ws.slice(i));
      if (a > maxW || b > maxW) continue;
      const sc = Math.abs(a - b) - (ws[i - 1].brk ? 400 : 0) - (PHRASE_END.test(prev) ? 150 : 0) + (WEAK_END.has(prev.toLowerCase()) ? 250 : 0);
      if (sc < score) { score = sc; best = i; }
    }
    return best < 0 ? null : [ws.slice(0, best), ws.slice(best)];
  };
  const out: Page[] = [];
  const close = (ws: W2[]) => { if (ws.length) out.push({ words: ws, lines: split(ws) ?? [ws] }); };
  for (const b of TIMINGS.beats as any[]) {
    let cur: W2[] = [];
    const seen: Record<string, number> = {};
    for (const x0 of b.words as Word[]) {
      const n = (seen[x0.w] = (seen[x0.w] ?? 0) + 1);
      const x: W2 = { ...x0, brk: BREAK_AFTER.has(`${b.id}:${x0.w}`), key: /\d/.test(x0.w) || KEYS.has(`${b.id}:${x0.w}`) || KEYS.has(`${b.id}:${x0.w}#${n}`) };
      if (cur.length && !split([...cur, x])) {
        let j = cur.length - 1;
        for (let i = cur.length - 1; i >= 0; i--) if (cur[i].brk) { j = i; break; }
        close(cur.slice(0, j + 1)); cur = cur.slice(j + 1);
      }
      cur.push(x);
      if (PHRASE_END.test(x.w)) { close(cur); cur = []; }
    }
    close(cur);
  }
  return out;
})();
const CAP_FROM = PAGES_CAP.map((p, i) => (i === 0 ? p.words[0].start - 0.05 : Math.max(p.words[0].start - 0.05, PAGES_CAP[i - 1].words[PAGES_CAP[i - 1].words.length - 1].start + CAP.hold)));
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9$%]/g, "");
function Captions({ t }: { t: number }) {
  if (t > DUR - 0.5) return null;
  const idx = PAGES_CAP.findIndex((p, i) => t >= CAP_FROM[i] && (i === PAGES_CAP.length - 1 || t < CAP_FROM[i + 1]));
  const page = PAGES_CAP[idx];
  if (!page || t > page.words[page.words.length - 1].end + 0.7) return null;
  const lineH = CAP.size * 1.16;
  const top = ZONES.captions.top + (ZONES.captions.bottom - ZONES.captions.top - lineH * page.lines.length) / 2;
  const appear = ease.back(ramp(t, CAP_FROM[idx], 0.18), 1.4);
  return (
    <div style={abs(SAFE.left, top, { width: SAFE.railX - SAFE.left })}>
      {page.lines.map((line, li) => (
        <div key={li} style={{ position: "relative", height: lineH, display: "flex", flexDirection: "row" }}>
          <div style={{ position: "relative", display: "flex", flexDirection: "row", columnGap: CAP.size * 0.24, alignItems: "center", height: lineH - 10, paddingLeft: 20, paddingRight: 20, background: C.card, transform: `rotate(${(li % 2 ? 0.8 : -0.9) + (idx % 3) * 0.3}deg) scale(${Math.min(1, 0.9 + 0.1 * appear)})`, boxShadow: "0px 6px 0px rgba(40,25,10,0.25)" }}>
            {line.map((x, i) => {
              const key = (x as any).key as boolean;
              const p = ease.back(ramp(t, x.start - 0.03, 0.16), 1.6);
              const hl = key ? ease.out3(ramp(t, x.start + 0.05, 0.22)) : 0;
              return (
                <div key={i} style={{ position: "relative", opacity: t >= x.start - 0.03 ? 1 : 0.18, transform: `translateY(${(1 - Math.min(1, p)) * 10}px)` }}>
                  {hl > 0 && <div style={abs(-4, CAP.size * 0.5, { width: `${hl * 100}%`, height: CAP.size * 0.36, background: C.hl })} />}
                  <div style={{ ...display(CAP.size, key ? C.red : C.ink), lineHeight: 1, position: "relative" }}>{x.w}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}


function Hud({ n, big = false }: { n: string; big?: boolean }) {
  return (
    <div style={abs(SAFE.left - 8, ZONES.hud.top + (big ? 40 : 0), { height: big ? 56 : 50, display: "flex", flexDirection: "row", alignItems: "center", columnGap: 14, paddingLeft: 18, paddingRight: 18, background: C.tape, transform: "rotate(-1.5deg)" })}>
      <div style={{ fontFamily: "JBMono", fontWeight: 800, fontSize: big ? 30 : 26, letterSpacing: "0.2em", color: C.ink }}>UNGRADED</div>
      <div style={{ fontFamily: "JBMono", fontWeight: 700, fontSize: big ? 30 : 26, letterSpacing: "0.14em", color: "#A3162B" }}>{n}</div>
    </div>
  );
}
function TitleBlock({ size, o, title = TITLE }: { size: number; o: number; title?: string }) {
  return (
    <div style={abs(SAFE.left, ZONES.title.top + 10, { width: SAFE.right - SAFE.left, opacity: o })}>
      <div style={abs(-22, -14, { width: 640, height: size * 2 + 104, background: C.card, transform: "rotate(-1deg)", boxShadow: "0px 8px 0px rgba(40,25,10,0.25)" })} />
      <div style={{ ...display(size), position: "relative", whiteSpace: "pre-line" }}>{title}</div>
      <div style={{ fontFamily: "Instrument", fontStyle: "italic", fontSize: 48, color: C.red, marginTop: 10, position: "relative" }}>{WHISPER}</div>
    </div>
  );
}
function Overlay({ t }: { t: number }) {
  const hookEnd = BEATS.hook.end + 0.2;
  const titleO = Math.max(1 - ramp(t, hookEnd - 0.25, 0.25), ramp(t, DUR - 0.45, 0.35));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{FONTS}</style>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(25,15,5,0.45) 100%)" }} />
      <Hud n="#009" />
      {titleO > 0.01 && <TitleBlock size={104} o={titleO} />}
      {KICKERS.map((s, i) => {
        if (t < s.from || t > s.to + 0.2 || titleO > 0.5) return null;
        const o = Math.min(ramp(t, s.from, 0.18), 1 - ramp(t, s.to - 0.2, 0.16), 1 - titleO);
        if (o <= 0.01) return null;
        return (
          <div key={i} style={abs(SAFE.left, ZONES.title.top + 10, { opacity: o, display: "flex", flexDirection: "row" })}>
            <div style={{ ...display(76), position: "relative", paddingLeft: 16, paddingRight: 16, paddingTop: 6, paddingBottom: 2, background: C.hl, transform: "rotate(-1.2deg)" }}>{s.text}</div>
          </div>
        );
      })}
      <Captions t={t} />
      <div style={abs(SAFE.left, ZONES.captions.bottom + 2, { width: SAFE.railX - SAFE.left, fontFamily: "JBMono", fontWeight: 600, fontSize: 24, letterSpacing: "0.03em", textTransform: "uppercase", color: "#FFFDF6", opacity: 0.9, whiteSpace: "nowrap" })}>{t >= B("meta") - 0.1 && t < B("school") ? "Macnamara, Hambrick & Oswald, Psych. Science, 2014" : SOURCE}</div>
    </AbsoluteFill>
  );
}

/* ================================================================== the reel */
const MIX = 0.5;
function Lights() {
  return (
    <>
      <ToneMapping mode="tony" exposure={0.42} />
      <AmbientLight brightness={340} color="#FFF1E0" />
      <DirectionalLight transform={Transform.fromXyz(4, 10, 9).lookingAt([0, 1, 0])} illuminance={3600} color="#FFF0DC" shadow_maps_enabled soft_shadow_size={2} />
      <SpotLight transform={Transform.fromXyz(-3, 6, 6).lookingAt([0, 1.2, 0])} intensity={3200000} outer_angle={0.8} inner_angle={0.4} color="#FFE2B8" shadow_maps_enabled />
      <PointLight transform={Transform.fromXyz(5, 4, 6)} intensity={800000} color="#DCE6FF" range={30} />
    </>
  );
}
function Hours() {
  const f = useCurrentFrame();
  const t = f / FPS;
  BOIL = Math.floor(f / 3) % 3;
  const cam = cameraAt(t);
  const sfx: [number, string, number][] = [];
  for (const [at] of SHOTS.slice(1, -1)) sfx.push([at, "whoosh", 0.22]);
  DRUM_EV.forEach((ev) => ev.slice(1).forEach(([at]) => sfx.push([at + 0.18, "pop", 0.16])));
  for (const tg of TAGS) sfx.push([tg.from, "pop", 0.22]);
  for (const [a, name, v] of [
    [CUE.not, "pop", 0.3], [CUE.average - 0.05, "stamp", 0.5], [CUE.half - 0.05, "rumble", 0.25], [CUE.gig - 0.15, "whoosh", 0.3],
    [B("kind") - 0.1, "whoosh", 0.3], [CUE.alone + 0.1, "pop", 0.25], [CUE.past + 0.1, "pop", 0.25], [CUE.feedback + 0.1, "pop", 0.25],
    [B("meta") + 0.4, "whoosh", 0.3], [CUE.fifth, "pop", 0.3], [CUE.four, "pop", 0.3], [CUE.outHere - 0.2, "whoosh", 0.35],
    [B("do") - 0.1, "whoosh", 0.3], [CUE.wrong, "pop", 0.25], [CUE.check + 0.1, "pop", 0.25], [CUE.tenL - 0.05, "stamp", 0.4],
  ] as [number, string, number][]) sfx.push([a, name, v]);
  return (
    <AbsoluteFill style={{ background: "#22201E" }}>
      <Camera3d transform={Transform.fromXyz(...cam.pos).lookingAt(cam.look)} projection={{ Perspective: { fov: rad(FOV) } }} />
      <Lights />
      <World t={t} />
      <Overlay t={t} />
      {sfx.map(([a, name, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(a * FPS))} durationInFrames={FPS * 3} layout="none" name={`sfx-${name}-${i}`}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={v * MIX} />
        </Sequence>
      ))}
      <Audio src={staticFile("voice.wav")} volume={MIX} />
      <Audio src={staticFile("music.wav")} volume={(fr: number) => interpolate(fr / FPS, [0, 0.5, DUR - 3, DUR], [0, 0.16 * MIX, 0.16 * MIX, 0.22 * MIX], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
}

/* ================================================================== the thumbnail: 10,000 + AVERAGE, half the students grey */
const COVER_T = CUE.reached + 0.4;
function Cover() {
  const t = COVER_T;
  BOIL = 0;
  const look: V3 = [0, 1.8, 0.2], dist = 9.3, p = rad(4);
  const pos: V3 = [look[0], look[1] + dist * Math.sin(p), look[2] + dist * Math.cos(p)];
  return (
    <AbsoluteFill style={{ background: "#22201E" }}>
      <Camera3d transform={Transform.fromXyz(...pos).lookingAt(look)} projection={{ Perspective: { fov: rad(FOV) } }} />
      <Lights />
      <World t={t} />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <style>{FONTS}</style>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(25,15,5,0.45) 100%)" }} />
        <Hud n="#009" big />
        <div style={abs(SAFE.left, ZONES.title.top + 50, { width: SAFE.railX - SAFE.left })}>
          <div style={abs(-22, -14, { width: 800, height: 330, background: C.card, transform: "rotate(-1deg)", boxShadow: "0px 8px 0px rgba(40,25,10,0.25)" })} />
          <div style={{ ...display(112), position: "relative", whiteSpace: "pre-line" }}>{"10,000 hours\nwas an average."}</div>
          <div style={{ fontFamily: "Instrument", fontStyle: "italic", fontSize: 56, color: C.red, marginTop: 12, position: "relative" }}>{WHISPER}</div>
        </div>
        <div style={abs(SAFE.left, 1500, { width: SAFE.railX - SAFE.left, fontFamily: "JBMono", fontWeight: 600, fontSize: 26, letterSpacing: "0.04em", textTransform: "uppercase", color: "#FFFDF6", opacity: 0.9 })}>Berlin violin study, 1993 · Ericsson</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

registerRoot(() => (
  <>
    <Composition id="hours" component={Hours} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />
    <Composition id="cover" component={Cover} width={W} height={H} fps={FPS} durationInFrames={1} />
  </>
));
