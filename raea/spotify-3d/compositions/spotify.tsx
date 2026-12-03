/**
 * RECEIPTS #009 — "Where your Spotify money goes", built in raea (Bevy through raea/3d).
 * Only the text comes from public/episodes/spotify-10: the voice, its word timings and the sourced figures
 * (SOURCES.md, Spotify 20-F FY2025, € millions; per €10: "our calc.").
 *
 *   ONE OBJECT: a stack of €10 in coins, 100 discs of 10¢, on a plinth beside a spinning record.
 *   It is split twice, in the world, disc by disc:
 *     where it comes from   8.93 subscriptions · 1.07 ads                        (total beat)
 *     where it goes         6.80 royalties & streaming · 0.81 building the app ·
 *                           0.83 marketing · 0.28 offices & admin · 1.28 Spotify keeps (music → keep beats)
 *   Disc counts at 10¢ (68 · 8 · 8 · 3 · 13 = 100) are the nearest split that still adds to 100; the amounts on screen are exact.
 *   The callout column hangs on the RIGHT (amount + label, a hairline to each slice), as in the series.
 *   BACKDROPS (Nano Banana, art/): listening at night (hook, arpu, you, point → loop), a recording studio (royalties),
 *   a tech office at night (the company) — opaque unlit cards that rise from under the floor.
 * Redundancy rule: a figure is on screen once at a time; pinned figures are removed from the captions.
 */
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Bloom, DepthOfField, ToneMapping } from "raea/3d";
import { Cuboid, Cylinder, Mesh3d, Torus } from "raea/mesh";
import { Fog, StandardMaterial } from "raea/pbr";
import { AmbientLight, DirectionalLight, Shadows, SpotLight } from "raea/light";
import { Quat, Transform } from "raea/transform";
import { Camera3d } from "raea/camera";
import { LinearRgba, Srgba } from "raea/color";
import TIMINGS from "./timings.json";

/* ------------------------------------------------------------------ house tokens */
const FPS = 30, W = 1080, H = 1920;
const P = { bg: "#060A14", floor: "#121A2E", seam: "#1E2A44", ink: "#F3F6EE", muted: "#98A3BD", lime: "#C8F53C", red: "#FF6B5E", amber: "#FFB648", blue: "#7FB2FF", violet: "#B98CFF", grey: "#9AA3B5", teal: "#5ED6C4", coin: "#C9A65A", coinEdge: "#8A6E34", vinyl: "#0C0D12" };
const SAFE = { top: 250, bottom: 1440, left: 64, right: 930, railX: 930 };
const DUR = TIMINGS.duration + 0.5;

/* ------------------------------------------------------------------ time helpers */
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (t: number, at: number, d: number) => clamp01((t - at) / d);
const inOut3 = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const outBack = (x: number, s = 1.6) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type V3 = [number, number, number];
const lerp3 = (a: number[], b: number[], k: number) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)] as V3;
const hexMix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(lerp(v, y[i], clamp01(k))).toString(16).padStart(2, "0")).join("");
};
const glow = (hex: string, k: number) => LinearRgba.from(Srgba.hex(hex)).mul(k);
const pulse = (t: number, at: number, d = 0.35) => Math.sin(Math.PI * ramp(t, at, d));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.25) => Math.min(ramp(t, a, fi), 1 - ramp(t, b - fo, fo));

type Word = { w: string; start: number; end: number };
const BEATS: Record<string, { start: number; end: number; words: Word[] }> = Object.fromEntries(TIMINGS.beats.map((b: any) => [b.id, b]));
const bare = (s: string) => s.replace(/[.,…:?!]+$/, "");
/** `w("music", "€6.80")` is when that word is spoken in the beat (trailing punctuation ignored). */
const w = (beat: string, word: string, n = 1) => {
  const ws = BEATS[beat].words.filter((x) => bare(x.w) === word);
  if (!ws.length) throw new Error(`cue word "${word}" not in beat ${beat}`);
  return (ws[n - 1] ?? ws[0]).start;
};
const B = (beat: string) => BEATS[beat].start;

/* ------------------------------------------------------------------ the money: €10 = 100 discs of 10¢ */
type Seg = { n: number; color: string; amount: string; label: string; at: number; keep?: boolean };
type Split = { id: string; segs: Seg[]; from: number; to: number };
const REVENUE: Split = { id: "rev", from: B("total"), to: B("arpu") + 0.3, segs: [
  { n: 89, color: P.teal, amount: "€8.93", label: "subscriptions", at: w("total", "nine") },
  { n: 11, color: P.amber, amount: "€1.07", label: "ads", at: w("total", "ten") },
] };
const COSTS: Split = { id: "cost", from: B("music"), to: DUR, segs: [
  { n: 68, color: P.red, amount: "€6.80", label: "royalties & streaming", at: w("music", "€6.80") },
  { n: 8, color: P.blue, amount: "81¢", label: "building the app", at: w("company", "81¢") },
  { n: 8, color: P.violet, amount: "83¢", label: "marketing", at: w("company", "83¢") },
  { n: 3, color: P.grey, amount: "28¢", label: "offices & admin", at: w("company", "28¢") },
  { n: 13, color: P.lime, amount: "€1.28", label: "Spotify keeps", at: w("keep", "€1.28"), keep: true },
] };
const segOf = (s: Split, i: number) => { let c = 0; for (let k = 0; k < s.segs.length; k++) { c += s.segs[k].n; if (i < c) return k; } return s.segs.length - 1; };
const first = (s: Split, k: number) => s.segs.slice(0, k).reduce((a, g) => a + g.n, 0);
const N = 100, DH = 0.075, R = 1.25, BASE = 0.24, SX = 0, REC: V3 = [4.4, 0, -3.2];
const discY = (i: number) => BASE + (i + 0.5) * DH;
const segMid = (s: Split, k: number) => BASE + (first(s, k) + s.segs[k].n / 2) * DH;
const TOP = BASE + N * DH;
const KEEP0 = first(COSTS, 4); // the 13 discs of profit

/* ------------------------------------------------------------------ camera */
type Shot = { t: number; pos: V3; look: V3; fov: number };
const shot = (t: number, target: V3, yaw: number, pitch: number, dist: number, fov = 30): Shot => {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return { t, look: target, fov, pos: [target[0] + dist * Math.sin(y) * Math.cos(p), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(y) * Math.cos(p)] };
};
const close = (t: number, yaw = -12, y = 3.9) => shot(t, [SX + 2.7, y, 0], yaw, 8, 34);
// frame 0: the stack on the RIGHT, the record behind it, "€10" on the left
const HERO = shot(0, [SX - 3.1, 3.5, -0.6], -14, 9, 40);
const SHOTS: Shot[] = [
  HERO,
  shot(w("hook", "€1.28") - 0.3, [SX - 1.0, TOP - 0.6, 0], -8, 20, 24),            // tight on the lime top as "€1.28" lands
  shot(B("twist") - 0.1, [SX - 1.2, 5.2, -0.8], 14, 11, 40),                  // a wider orbit: the year card
  close(B("total") - 0.2),
  shot(B("arpu") - 0.1, [REC[0] - 1.6, 1.0, REC[2] + 0.4], 24, 26, 24),       // down to the record: who pays what
  close(B("music") - 0.2),
  close(B("company") - 0.1, -20, 5.6),                                         // up the stack, the thin slices
  shot(B("keep") - 0.2, [SX, TOP - 0.7, 0], -6, 16, 19),                       // into the lime top
  shot(w("keep", "€2.2B") - 0.2, [SX + 1.0, 3.6, -0.6], 8, 10, 40),            // pull back: the whole year
  shot(B("ads") - 0.15, [SX - 1.0, TOP - 0.6, 0], -14, 14, 26),                   // wide, the ads card
  close(B("you") - 0.15, 4, 3.4),
  shot(w("point", "rents") - 0.2, [SX, TOP - 0.8, 0], -8, 14, 22),             // the lime top again
  shot(B("ask") - 0.1, [SX, 4.4, 0], 16, 4, 30),                               // low orbit for the question
  { ...HERO, t: DUR - 2.0 },
];
function cameraAt(t: number) {
  let k = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t) k = i;
  const prev = SHOTS[Math.max(0, k - 1)], cur = SHOTS[k];
  const e = k === 0 ? 1 : inOut3(ramp(t, cur.t, 0.9));
  let pos = lerp3(prev.pos, cur.pos, e);
  const look = lerp3(prev.look, cur.look, e), fov = lerp(prev.fov, cur.fov, e);
  const still = Math.min(ramp(t, 0.6, 1.2), 1 - ramp(t, DUR - 1.15, 1.0)); // no drift at both ends: the loop meets frame 0
  const a = (Math.sin(t * 0.42) * 0.04 + Math.sin(t * 0.17 + 1) * 0.025) * still;
  const dx = pos[0] - look[0], dz = pos[2] - look[2];
  pos = [look[0] + dx * Math.cos(a) - dz * Math.sin(a), pos[1] + Math.sin(t * 0.3) * 0.05 * still, look[2] + dx * Math.sin(a) + dz * Math.cos(a)];
  return { pos, look, fov };
}
type Cam = ReturnType<typeof cameraAt>;
/** World point → pixel of the 1080×1920 frame, through the same camera that renders it. */
function project(cam: Cam, p: V3): [number, number] {
  const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a: number[]) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = norm(sub(cam.look, cam.pos)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const v = sub(p, cam.pos), z = dot(v, f);
  const tan = Math.tan((cam.fov * Math.PI) / 360);
  return [(dot(v, r) / (z * tan * (W / H)) * 0.5 + 0.5) * W, (0.5 - (dot(v, u) / (z * tan)) * 0.5) * H];
}

/* ------------------------------------------------------------------ what the stack shows at time t */
/** Colour of disc i: plain coin, the revenue split, then the cost split; the profit glows on the hook. */
function discLook(i: number, t: number): { color: string; e: number; lit: string; dx: number } {
  let color = P.coin, e = 0, lit = P.amber, dx = 0;
  const drain = 1 - ramp(t, DUR - 1.9, 0.6); // back to plain coins for the loop
  // hook: the 13 profit discs light up on "€1.28", then go dark on "never made a profit"
  if (i >= KEEP0) {
    const h = (1 - ramp(t, w("twist", "never"), 0.35)) * (1 - ramp(t, B("total") - 0.3, 0.2));
    color = hexMix(color, P.lime, h); e = 1.4 * h; lit = P.lime;
    const dark = ramp(t, w("twist", "never"), 0.35) * (1 - ramp(t, B("total") - 0.3, 0.3));
    color = hexMix(color, "#3A3F4C", dark);
  }
  // revenue split, bottom-up wave per slice
  const rv = win(t, REVENUE.from, REVENUE.to, 0.01, 0.4);
  if (rv > 0) {
    const k = segOf(REVENUE, i), g = REVENUE.segs[k];
    const c = ramp(t, g.at + (i - first(REVENUE, k)) * 0.006, 0.25) * rv;
    color = hexMix(color, g.color, c); e = Math.max(e * (1 - c), 0.3 * c); lit = g.color;
  }
  // last second: back to plain coins with the profit lit, exactly as on frame 0
  const endLit = i >= KEEP0 ? ramp(t, DUR - 1.9, 0.6) : 0;
  if (endLit > 0) return { color: hexMix(P.coin, P.lime, endLit), e: 1.4 * endLit, lit: P.lime, dx: 0 };
  // cost split
  const k = segOf(COSTS, i), g = COSTS.segs[k];
  const c = ramp(t, g.at + (i - first(COSTS, k)) * 0.008, 0.25) * drain * (t >= COSTS.from ? 1 : 0);
  if (c > 0) {
    color = hexMix(color, g.color, c); lit = g.color;
    e = (g.keep ? 1.6 + 1.6 * Math.max(pulse(t, w("keep", "best"), 0.7), pulse(t, w("ask", "Spotify"), 0.7)) : 0.28) * c;
    // "goes straight back out": the royalty discs slide toward the record, then settle back
    if (k === 0) dx = 0.55 * Math.sin(Math.PI * ramp(t, w("music", "out") - 0.2, 1.1)) * (1 + 0.15 * Math.sin(i));
  }
  // the free tier: the 11 ad discs of the revenue split come back amber on top, 9 of them turn red on "82¢"
  const adsW = win(t, w("ads", "Ads") - 0.2, B("you"), 0.3, 0.3);
  if (adsW > 0) {
    const a0 = first(REVENUE, 1), isAd = i >= a0;
    const cost = isAd && i < a0 + 9 ? ramp(t, w("ads", "82¢") + (i - a0) * 0.02, 0.25) : 0;
    color = hexMix(color, isAd ? hexMix(P.amber, P.red, cost) : hexMix(P.bg, P.teal, 0.3), adsW);
    e = lerp(e, isAd ? 0.6 : 0, adsW); lit = cost > 0.5 ? P.red : isAd ? P.amber : P.teal;
    return { color, e, lit, dx };
  }
  // emphasis: one slice at a time
  const em = emphasis(t, k);
  if (em < 1) color = hexMix(P.bg, color, lerp(0.18, 1, em));
  else e += 0.9 * (em - 1) * c;
  return { color, e: e * Math.max(em, 0.3), lit, dx };
}
/** 1 normal, <1 dimmed, >1 lit. */
function emphasis(t: number, k: number) {
  const you = win(t, B("you"), B("point"), 0.3, 0.3);
  const keep = Math.max(win(t, B("keep"), w("keep", "€2.2B"), 0.3, 0.3), win(t, w("point", "rents"), DUR - 1.9, 0.3, 0.4));
  if (you > 0) return lerp(1, k === 0 ? 1.5 : 0.25, you);
  if (keep > 0) return lerp(1, k === 4 ? 1.6 : 0.4, keep);
  return 1;
}

/* ------------------------------------------------------------------ 3D */
function Stack({ t }: { t: number }) {
  const out: JSX.Element[] = [
    <Mesh3d key="plinth" name="plinth" transform={Transform.fromXyz(SX, BASE / 2, 0)}>
      <Cylinder radius={R + 0.35} half_height={BASE / 2} />
      <StandardMaterial base_color="#1A2440" perceptual_roughness={0.4} metallic={0.2} />
    </Mesh3d>,
  ];
  for (let i = 0; i < N; i++) {
    const d = discLook(i, t);
    // the stack is struck when "€10" is first said and when it is followed ("Now follow €10")
    const pop = 1 + 0.05 * Math.max(pulse(t, w("hook", "€10") + i * 0.004, 0.3), pulse(t, w("music", "€10") + i * 0.004, 0.3));
    const tilt = ((i * 37) % 11) / 11 - 0.5; // stacked by hand: each coin a little off-centre
    out.push(
      <Mesh3d key={`d-${i}`} name={`disc-${i}`} allowOverlap transform={Transform.fromXyz(SX + tilt * 0.05 + d.dx, discY(i), ((i * 53) % 7) / 7 * 0.04 - 0.02).withRotation(Quat.fromEuler("XYZ", 0, i * 0.61, 0)).withScale([pop, 1, pop])}>
        <Cylinder radius={R} half_height={DH / 2 - 0.006} />
        <StandardMaterial base_color={d.color} perceptual_roughness={0.32} metallic={d.color === P.coin ? 0.85 : 0.35} emissive={glow(d.lit, d.e)} />
      </Mesh3d>,
    );
    // a milled edge every €1: the stack reads as cash before it reads as a chart
    if (i % 10 === 9 && i < N - 1) out.push(
      <Mesh3d key={`r-${i}`} name={`rim-${i}`} allowOverlap transform={Transform.fromXyz(SX + d.dx, BASE + (i + 1) * DH, 0).withRotation(Quat.fromEuler("XYZ", Math.PI / 2, 0, 0))}>
        <Torus major_radius={R + 0.005} minor_radius={0.012} />
        <StandardMaterial base_color={P.coinEdge} perceptual_roughness={0.5} metallic={0.6} />
      </Mesh3d>,
    );
  }
  return <>{out}</>;
}

/** The record on its plinth behind the stack: it spins the whole reel (a mark on the label shows it). */
function Record({ t }: { t: number }) {
  const spin = Quat.fromEuler("XYZ", 0, -t * 1.6, 0);
  const y = 0.34, lift = 0.06 * pulse(t, w("loop", "play"), 0.5);
  const at = (dy: number) => Transform.fromXyz(REC[0], y + dy + lift, REC[2]).withRotation(spin);
  const ring = (r: number, k: number) => (
    <Mesh3d key={`g-${k}`} name={`groove-${k}`} allowOverlap transform={Transform.fromXyz(REC[0], y + 0.036 + lift, REC[2]).withRotation(Quat.fromEuler("XYZ", Math.PI / 2, 0, 0))}>
      <Torus major_radius={r} minor_radius={0.006} />
      <StandardMaterial base_color="#2A2D38" perceptual_roughness={0.2} metallic={0.4} />
    </Mesh3d>
  );
  return (
    <>
      <Mesh3d name="rec-plinth" transform={Transform.fromXyz(REC[0], 0.14, REC[2])}>
        <Cuboid half_size={[3.0, 0.14, 3.0]} />
        <StandardMaterial base_color="#1A2440" perceptual_roughness={0.45} metallic={0.15} />
      </Mesh3d>
      <Mesh3d name="vinyl" allowOverlap transform={at(0)}>
        <Cylinder radius={2.6} half_height={0.035} />
        <StandardMaterial base_color={P.vinyl} perceptual_roughness={0.18} metallic={0.3} />
      </Mesh3d>
      {[1.2, 1.55, 1.9, 2.25].map(ring)}
      <Mesh3d name="label" allowOverlap transform={at(0.04)}>
        <Cylinder radius={0.85} half_height={0.008} />
        <StandardMaterial base_color={P.amber} perceptual_roughness={0.6} emissive={glow(P.amber, 0.25)} />
      </Mesh3d>
      <Mesh3d name="label-mark" allowOverlap transform={Transform.fromXyz(REC[0] + 0.45 * Math.cos(-t * 1.6), y + 0.05 + lift, REC[2] - 0.45 * Math.sin(-t * 1.6)).withRotation(spin)}>
        <Cuboid half_size={[0.28, 0.006, 0.07]} />
        <StandardMaterial base_color={P.bg} perceptual_roughness={0.6} />
      </Mesh3d>
      <Mesh3d name="spindle" allowOverlap transform={at(0.1)}>
        <Cylinder radius={0.06} half_height={0.08} />
        <StandardMaterial base_color="#D9DCE4" perceptual_roughness={0.2} metallic={1} />
      </Mesh3d>
    </>
  );
}

/** AI backdrops (art/, Nano Banana in the Gemini app): opaque unlit cards, the picture flipped in setup.sh (a Cuboid's
 *  front face maps it upside down). The next card rises from under the floor in front of the last; frame 0 = listening. */
const BG_Z = -16, BG_W = 34, BG_H = (BG_W * 16) / 9, FLOOR_BACK = -6.5;
function Card({ name, src, pos }: { name: string; src: string; pos: V3 }) {
  return (
    <Mesh3d name={name} allowOverlap transform={Transform.fromXyz(...pos)}>
      <Cuboid half_size={[BG_W / 2, BG_H / 2, 0.02]} />
      <StandardMaterial base_color="#B0B0B0" base_color_texture={staticFile(src)} unlit /> {/* ×0.7: the picture stays behind the data */}
    </Mesh3d>
  );
}
function Backdrops({ t, cam }: { t: number; cam: Cam }) {
  const rise = (a: number, b: number) => inOut3(ramp(t, a, 0.9)) * (1 - inOut3(ramp(t, b, 0.7)));
  const studio = Math.max(rise(B("music") - 0.3, B("company") - 0.3), rise(B("you") - 0.3, B("point") - 0.3));
  const office = rise(B("company") - 0.2, B("ads") - 0.3);
  const y = 7, park = BG_H + 4;
  const k = (BG_Z - cam.pos[2]) / (cam.look[2] - cam.pos[2]);
  const cx = 0.85 * (cam.pos[0] + (cam.look[0] - cam.pos[0]) * k);
  return (
    <>
      <Card name="bg-listen" src="art/bg-listen.png" pos={[cx, y, BG_Z]} />
      <Card name="bg-studio" src="art/bg-studio.png" pos={[cx, y - (1 - studio) * park, BG_Z + 0.4]} />
      <Card name="bg-office" src="art/bg-office.png" pos={[cx, y - (1 - office) * park, BG_Z + 0.8]} />
    </>
  );
}

/* ------------------------------------------------------------------ type */
const FONTS = `
@font-face { font-family: "Bricolage"; src: url("${staticFile("fonts/BricolageGrotesque-latin.ttf")}"); font-weight: 200 800; }
@font-face { font-family: "Instrument"; src: url("${staticFile("fonts/InstrumentSerif-Italic-latin.ttf")}"); font-style: italic; }
@font-face { font-family: "JBMono"; src: url("${staticFile("fonts/JetBrainsMono-latin.ttf")}"); }`;
const display = (size: number, color = P.ink): React.CSSProperties => ({ fontFamily: "Bricolage", fontWeight: 800, fontSize: size, lineHeight: 0.94, letterSpacing: "-0.01em", textTransform: "uppercase", color, textShadow: "0 4px 0 rgba(0,0,0,0.5)" });
const mono = (size: number, color = P.ink): React.CSSProperties => ({ fontFamily: "JBMono", fontWeight: 700, fontSize: size, letterSpacing: "0.04em", textTransform: "uppercase", color });
const abs = (left: number, top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left, top, ...extra });
const line = (x: number, y: number, wdt: number, hgt: number, color: string, o: number) => (
  <div style={abs(x, y, { width: Math.max(1, wdt), height: Math.max(1, hgt), background: color, opacity: o })} />
);
const shade = "0 2px 0 rgba(0,0,0,0.7), 0 0 18px rgba(6,10,20,0.9)";
const popS = (t: number, at: number) => Math.max(0.6, Math.min(1.08, outBack(ramp(t, at, 0.3), 2))); // never 0: a zero-size box reads as full-frame to raea check

/** The callouts: one row per slice of the split on screen, on the right, a hairline to the slice's edge. */
const ROW_GAP = 128, CALL_X = 540, CALL_TOP = 440, CALL_BOTTOM = 960;
function Callouts({ t, cam }: { t: number; cam: Cam }) {
  const s = t >= REVENUE.from && t < B("arpu") - 0.2 ? REVENUE : t >= COSTS.from && t < w("keep", "€2.2B") - 0.25 ? COSTS : null;
  if (!s) return null;
  const fade = Math.min(ramp(t, s.from + 0.6, 0.25), s === REVENUE ? 1 - ramp(t, B("arpu") - 0.45, 0.25) : 1 - ramp(t, w("keep", "€2.2B") - 0.5, 0.25));
  // in the close-up on the lime top only the profit row stays (the other slices are below the frame)
  const keepOnly = s === COSTS && t >= B("keep") - 0.2;
  const only = (k: number) => !keepOnly || !!s.segs[k].keep;
  const ys = s.segs.map((_, k) => project(cam, [SX, segMid(s, k), 0])[1]);
  const idx = s.segs.map((_, k) => k).filter(only);
  const rows = ys.slice();
  for (let j = 1; j < idx.length; j++) rows[idx[j]] = Math.min(rows[idx[j]], rows[idx[j - 1]] - ROW_GAP);
  const lift = Math.max(0, CALL_TOP - rows[idx[idx.length - 1]]);
  const drop = Math.max(0, rows[idx[0]] + lift - CALL_BOTTOM);
  for (const k of idx) rows[k] = rows[k] + lift - drop;
  return (
    <>
      {/* the stake: €10 above the stack, while the costs are followed */}
      {(() => { const [hx, hy] = project(cam, [SX, TOP + 0.5, 0]); const o = s === COSTS ? Math.min(fade, 1 - ramp(t, B("company") + 0.3, 0.3)) : 0; return o > 0.01 && (
        <div style={abs(hx - 160, hy - 92, { width: 320, textAlign: "center", opacity: o, ...display(84, P.ink) })}>€10</div>
      ); })()}
      {s.segs.map((g, k) => {
        const o = Math.min(ramp(t, g.at - 0.05, 0.2), fade) * (only(k) ? 1 : 1 - ramp(t, B("keep") - 0.2, 0.01));
        if (o <= 0) return null;
        const y = rows[k], ly = Math.min(1120, ys[k]);
        const [ex] = project(cam, [SX + R + 0.05, segMid(s, k), 0.3]);
        const big = g.keep || k === 0;
        return (
          <div key={k}>
            <div style={abs(keepOnly ? SAFE.left : CALL_X, keepOnly ? 560 : y - 56, { width: keepOnly ? 420 : SAFE.right - CALL_X, opacity: o })}>
              <div style={{ ...display(big ? 88 : 64, g.keep ? P.lime : hexMix(g.color, P.ink, 0.2)), transform: `scale(${popS(t, g.at)})`, transformOrigin: "left bottom", height: big ? 84 : 62, marginTop: big ? -22 : 0 }}>{g.amount}</div>
              <div style={{ ...mono(28, hexMix(g.color, P.ink, 0.5)), marginTop: 6, whiteSpace: "nowrap", textShadow: shade }}>{g.label}</div>
              {s === COSTS && k === 0 && !keepOnly && (
                <div style={{ ...mono(26, P.muted), marginTop: 8, lineHeight: 1.35, textShadow: shade, opacity: 1 - ramp(t, B("company") + 0.2, 0.3) }}>
                  {[["labels", "labels"], ["publishers", "· publishers"], ["artists", "· artists"]].map(([wd, txt]) => <span key={wd} style={{ opacity: ramp(t, w("music", wd), 0.15) }}>{txt} </span>)}
                  <br /><span style={{ opacity: ramp(t, w("music", "streaming"), 0.15) }}>+ streaming</span>
                </div>
              )}
            </div>
            {!keepOnly && line(Math.min(ex, CALL_X - 30) + 6, ly, CALL_X - 24 - Math.min(ex, CALL_X - 30), 2, P.muted, o)}
            {!keepOnly && line(CALL_X - 20, Math.min(y, ly), 2, Math.abs(ly - y) + 2, P.muted, o)}
            {!keepOnly && line(CALL_X - 20, y, 12, 2, P.muted, o)}
          </div>
        );
      })}
    </>
  );
}

function Overlay({ t, cam }: { t: number; cam: Cam }) {
  const titleO = COVER ? 1 : Math.max(1 - ramp(t, w("hook", "keeps") - 0.15, 0.25), ramp(t, DUR - 0.75, 0.3));
  // "€10" on the left: frame 0 and the last second, same place (the loop meets frame 0)
  const tenO = Math.max(1 - ramp(t, B("twist") - 0.2, 0.25), ramp(t, DUR - 1.15, 0.25));
  const tenS = 1 + 0.08 * pulse(t, w("hook", "€10"));
  const keepO = Math.max(1 - ramp(t, w("twist", "never"), 0.3), ramp(t, DUR - 1.15, 0.25));
    const yearO = win(t, w("twist", "2024"), B("total"), 0.2, 0.25), yearB = ramp(t, w("twist", "never"), 0.2);
  const revO = win(t, w("total", "€17.2B"), B("arpu"), 0.15, 0.3);
  const plans = ["family plans", "students", "cheaper countries"].map((s, i) => ramp(t, w("arpu", ["Family", "students", "cheaper"][i]), 0.2));
  const arpuO = win(t, B("arpu"), B("music") - 0.05, 0.2, 0.25), arpuN = ramp(t, w("arpu", "€4.63"), 0.15);
  const yearProfitO = win(t, w("keep", "€2.2B"), B("ads"), 0.15, 0.25);
  const adsO = win(t, w("ads", "€1.8B") - 0.05, B("you"), 0.15, 0.25), adsB = win(t, w("ads", "82¢"), B("you"), 0.2, 0.25);
  const [ax, ay] = project(cam, [SX - R - 0.05, BASE + (first(REVENUE, 1) + 4.5) * DH, 0.3]);
  const adsY = Math.min(1000, Math.max(640, ay));
  const youO = win(t, w("you", "€4.63"), B("point"), 0.15, 0.25), youB = ramp(t, w("you", "€3"), 0.15);
  const tag = t >= B("music") && t < w("keep", "€2.2B") ? "where it goes · 2025" : t >= B("total") && t < B("music") ? "where it comes from · 2025" : "Spotify · all of 2025";
  const tagO = Math.min(ramp(t, B("twist"), 0.3), 1 - ramp(t, DUR - 2.0, 0.3)) * (revO > 0.5 || yearProfitO > 0.5 || yearO > 0.5 || adsO > 0.5 ? 0 : 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{FONTS}</style>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 640, backgroundImage: "linear-gradient(180deg, rgba(6,10,20,0.88) 0%, rgba(6,10,20,0.55) 55%, rgba(6,10,20,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 1130, width: W, height: 790, backgroundImage: "linear-gradient(180deg, rgba(6,10,20,0) 0%, rgba(6,10,20,0.78) 20%, rgba(6,10,20,0.86) 100%)" }} />

      <div style={abs(SAFE.left, SAFE.top, { display: "flex", alignItems: "center", gap: 16 })}>
        <div style={{ ...mono(28, P.bg), background: P.lime, padding: "9px 14px 8px 17px", borderRadius: 4, letterSpacing: "0.2em" }}>RECEIPTS</div>
        <div style={mono(28, P.lime)}>#009</div>
      </div>
      {titleO > 0.01 && (
        <div style={abs(SAFE.left, 324, { width: 900, opacity: titleO })}>
          <div style={display(104)}>Where your<br />Spotify<br />money goes</div>
        </div>
      )}
      {tagO > 0.01 && titleO < 0.5 && <div style={abs(SAFE.left, 330, { ...mono(28, P.muted), opacity: tagO, textShadow: shade })}>{tag}</div>}

      {tenO > 0.01 && (
        <div style={abs(SAFE.left, 850, { opacity: tenO, transform: `scale(${tenS})`, transformOrigin: "left bottom" })}>
          <div style={display(200, P.ink)}>€10</div>
          <div style={{ ...mono(30, P.muted), marginTop: 10, textShadow: shade }}>of what Spotify makes</div>
        </div>
      )}
      {keepO > 0.01 && (
        <div style={abs(SAFE.left, 640, { width: 400, opacity: keepO, transform: `scale(${1 + 0.08 * pulse(t, w("hook", "€1.28"))})`, transformOrigin: "left center" })}>
          <div style={display(96, P.lime)}>€1.28</div>
          <div style={{ ...mono(28, P.lime), marginTop: 4, textShadow: shade }}>it keeps (profit)</div>
        </div>
      )}
      {yearO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: yearO })}>
          <div style={{ ...mono(30, P.amber), textShadow: shade }}>until 2024</div>
          <div style={{ ...display(84, P.ink), marginTop: 10, opacity: yearB }}>no full year<br />of net profit</div>
        </div>
      )}
      {revO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: revO, transform: `scale(${popS(t, w("total", "€17.2B"))})`, transformOrigin: "left bottom" })}>
          <div style={display(120, P.ink)}>€17.2B</div>
          <div style={{ ...mono(28, P.muted), marginTop: 8, textShadow: shade }}>taken in · 2025</div>
        </div>
      )}
      {arpuO > 0.01 && (
        <div style={abs(SAFE.left, 440, { opacity: arpuO })}>
          <div style={{ ...mono(26, P.muted), opacity: plans[0], marginBottom: 12, textShadow: shade }}>pulled down by</div>
          {plans.map((o, i) => <div key={i} style={{ ...display(48, P.ink), opacity: o, marginBottom: 10 }}>{["family plans", "students", "cheaper countries"][i]}</div>)}
          <div style={{ opacity: arpuN, transform: `scale(${popS(t, w("arpu", "€4.63"))})`, transformOrigin: "left bottom", marginTop: 26 }}>
            <div style={display(200, P.teal)}>€4.63</div>
            <div style={{ ...mono(30, hexMix(P.teal, P.ink, 0.5)), marginTop: 10, textShadow: shade }}>a month, the average subscriber</div>
          </div>
        </div>
      )}
      {yearProfitO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: yearProfitO, transform: `scale(${popS(t, w("keep", "€2.2B"))})`, transformOrigin: "left bottom" })}>
          <div style={display(120, P.lime)}>€2.2B</div>
          <div style={{ ...mono(28, P.lime), marginTop: 8, textShadow: shade }}>operating profit · 2025 · a record</div>
        </div>
      )}
      {adsO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: adsO, transform: `scale(${popS(t, w("ads", "€1.8B"))})`, transformOrigin: "left bottom" })}>
          <div style={display(120, P.amber)}>€1.8B</div>
          <div style={{ ...mono(28, P.amber), marginTop: 8, textShadow: shade }}>free tier · ads · 2025</div>
        </div>
      )}
      {adsB > 0.01 && (
        <div style={abs(SAFE.left, adsY - 56, { width: 400, opacity: adsB })}>
          <div style={{ ...display(88, P.red), transform: `scale(${popS(t, w("ads", "82¢"))})`, transformOrigin: "left bottom" }}>82¢</div>
          <div style={{ ...mono(28, hexMix(P.red, P.ink, 0.5)), marginTop: 6, textShadow: shade }}>of every €1 of ads<br />went to costs</div>
        </div>
      )}
      {adsB > 0.01 && line(SAFE.left + 420, ay, Math.max(0, ax - SAFE.left - 426), 2, P.muted, adsB)}
      {adsB > 0.01 && line(SAFE.left + 420, Math.min(ay, adsY), 2, Math.abs(ay - adsY) + 2, P.muted, adsB)}
      {youO > 0.01 && (
        <div style={abs(CALL_X, 470, { width: SAFE.right - CALL_X, opacity: youO })}>
          <div style={display(72, P.teal)}>€4.63</div>
          <div style={{ ...mono(28, hexMix(P.teal, P.ink, 0.5)), marginTop: 6, textShadow: shade }}>your month</div>
          <div style={{ ...display(110, P.red), marginTop: 44, opacity: youB, transform: `scale(${popS(t, w("you", "€3"))})`, transformOrigin: "left bottom" }}>≈ €3</div>
          <div style={{ ...mono(28, hexMix(P.red, P.ink, 0.5)), marginTop: 6, opacity: youB, textShadow: shade }}>pays for what<br />you play</div>
        </div>
      )}

      <Callouts t={t} cam={cam} />

      {!COVER && <Captions t={t} />}
      <div style={abs(SAFE.left, 1372, { ...mono(28, P.muted), letterSpacing: "0.02em", width: SAFE.railX - SAFE.left, whiteSpace: "nowrap" })}>Spotify 20-F FY2025 (SEC) · per €10: our calc.</div>
    </AbsoluteFill>
  );
}

/** Captions from the transcript. Figures already on screen are NOT repeated here (one figure, one place). */
const HIDE = new Set(["hook:€1.28", "hook:€10", "total:€17.2B", "arpu:€4.63", "music:€10", "music:€6.80", "company:81¢", "company:83¢", "company:28¢",
  "keep:€1.28", "keep:€2.2B", "ads:€1.8B", "ads:82¢", "you:€4.63", "you:€3"]);
const isHidden = (beat: string, x: Word) => HIDE.has(`${beat}:${bare(x.w)}`) || (beat === "ads" && x.start >= w("ads", "but") - 0.01);
const SMALL = new Set(["a", "an", "the", "to", "of", "in", "it", "its", "and", "for", "is", "your", "that's"]);
const PHRASES: Word[][] = (() => {
  const out: Word[][] = [];
  for (const b of TIMINGS.beats as any[]) {
    const beat: Word[][] = [];
    let cur: Word[] = [], len = 0, gap = false;
    const flush = () => { if (cur.length) beat.push(cur); cur = []; len = 0; };
    const n = b.words.length;
    (b.words as Word[]).forEach((x, k) => {
      if (isHidden(b.id, x)) { flush(); gap = true; return; }
      if (cur.length && len + x.w.length > 28) {
        const carry: Word[] = [];
        while (cur.length > 1 && SMALL.has(bare(cur[cur.length - 1].w).toLowerCase())) carry.unshift(cur.pop()!);
        flush(); cur = carry; len = carry.reduce((a, y) => a + y.w.length + 1, 0);
      }
      // a beat's last word alone joins the chunk before it (no orphans), unless a figure sat between
      const prev = beat[beat.length - 1];
      if (!cur.length && !gap && prev && k === n - 1 && prev.reduce((a, y) => a + y.w.length + 1, 0) + x.w.length <= 30) { prev.push(x); return; }
      gap = false;
      cur.push(x); len += x.w.length + 1;
      if (/[.…?:]$/.test(x.w) || (/[,]$/.test(x.w) && len >= 12)) flush();
    });
    flush();
    out.push(...beat.filter((c) => !(c.length === 1 && SMALL.has(bare(c[0].w).toLowerCase())))); // no lone "to" / "that's" left by a hidden figure
  }
  return out;
})();
const KEYWORDS = ["keeps", "profit", "profit,", "royalties", "left", "rents"];
function Captions({ t }: { t: number }) {
  const i = PHRASES.findIndex((p, k) => t >= p[0].start - 0.05 && t < (PHRASES[k + 1]?.[0].start ?? 1e9) - 0.05 && t < p[p.length - 1].end + 0.6 && t < DUR - 0.5);
  if (i < 0) return null;
  const p = PHRASES[i];
  return (
    <div style={abs(SAFE.left, 1185, { width: SAFE.railX - SAFE.left, display: "flex", flexWrap: "wrap", columnGap: 22, rowGap: 4 })}>
      {/* a small word is glued to the next one, so no line ends on "a" or "the" */}
      {p.reduce((gs: Word[][], x, k) => { if (k > 0 && SMALL.has(bare(p[k - 1].w).toLowerCase()) && !/[.,:?]$/.test(p[k - 1].w)) gs[gs.length - 1].push(x); else gs.push([x]); return gs; }, []).map((g, gi) => (
        <span key={gi} style={{ whiteSpace: "nowrap", display: "inline-flex", columnGap: 22 }}>
          {g.map((x, k) => {
            const on = t >= x.start - 0.04;
            const hot = KEYWORDS.includes(bare(x.w).toLowerCase());
            return <span key={k} style={{ ...display(84, on ? (hot ? P.lime : P.ink) : "#B7BFD2") }}>{x.w}</span>;
          })}
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ the frame */
/** COVER: one frame of the hook (the lime top, "€1.28" over "€10") with the title held and no captions. */
let COVER = false;
const COVER_T = 2.6;
function Spotify009() {
  const f = useCurrentFrame();
  const t = COVER ? COVER_T : f / FPS;
  const cam = cameraAt(t);
  const focus = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]);
  const sfx: [number, string, number][] = [[0, "boom", 0.35], ...SHOTS.slice(1, -1).map((s) => [s.t + 0.1, "whoosh", 0.3] as [number, string, number]),
    [w("hook", "€1.28"), "stamp", 0.5], [w("twist", "never"), "pop", 0.4], [w("total", "€17.2B"), "rumble", 0.4],
    ...REVENUE.segs.map((g) => [g.at, "pop", 0.42] as [number, string, number]), [w("arpu", "€4.63"), "stamp", 0.5],
    ...COSTS.segs.map((g) => [g.at, g.keep ? "stamp" : "pop", g.keep ? 0.55 : 0.42] as [number, string, number]),
    [w("keep", "€2.2B"), "rumble", 0.4], [w("ads", "82¢"), "pop", 0.45], [w("you", "€3"), "stamp", 0.5], [w("point", "rents"), "pop", 0.4]];
  return (
    <AbsoluteFill style={{ background: P.bg }}>
      <Camera3d transform={Transform.fromXyz(...cam.pos).lookingAt(cam.look)} projection={{ Perspective: { fov: (cam.fov * Math.PI) / 180 } }}>
        <DepthOfField focal_distance={focus} aperture_f_stops={2.8} />
      </Camera3d>
      <ToneMapping mode="tony" exposure={0.2} />
      <Bloom intensity={0.35} threshold={0.9} />
      <Shadows distance={120} firstCascade={45} mapSize={2048} />
      <AmbientLight brightness={150} color="#B8C4FF" />
      <DirectionalLight transform={Transform.fromXyz(cam.look[0] - 6, 14, 10).lookingAt([cam.look[0], 0, 0])} illuminance={5200} color="#FFF1E0" shadow_maps_enabled soft_shadow_size={2} />
      <SpotLight transform={Transform.fromXyz(SX + 3, 14, 7).lookingAt([SX, 3, 0])} intensity={6000000} outer_angle={0.55} inner_angle={0.25} color="#FFE6F0" shadow_maps_enabled />
      <Fog color={P.bg} near={focus * 1.3} far={focus * 3.2} />
      <Mesh3d name="floor" transform={Transform.fromXyz(0, -0.05, FLOOR_BACK + 100)}>
        <Cuboid half_size={[200, 0.05, 100]} />
        <StandardMaterial base_color={P.floor} perceptual_roughness={0.35} />
      </Mesh3d>
      {Array.from({ length: 16 }, (_, k) => (
        <Mesh3d key={`sx-${k}`} name={`seam-x-${k}`} transform={Transform.fromXyz(-20 + k * 2.5, 0.002, FLOOR_BACK + 16)}>
          <Cuboid half_size={[0.012, 0.002, 16]} />
          <StandardMaterial base_color={P.seam} perceptual_roughness={0.6} />
        </Mesh3d>
      ))}
      <Backdrops t={t} cam={cam} />
      <Record t={t} />
      <Stack t={t} />

      <Overlay t={t} cam={cam} />

      {sfx.map(([at, name, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={FPS * 3} layout="none" name={`sfx-${name}-${i}`}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={v * 0.6} />
        </Sequence>
      ))}
      <Audio src={staticFile("voice.wav")} volume={0.62} />
      <Audio src={staticFile("music.wav")} volume={(fr: number) => interpolate(fr / FPS, [0, 0.5, DUR - 3, DUR], [0, 0.13, 0.13, 0.18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
}

function SpotifyCover() { COVER = true; return <Spotify009 />; }
registerRoot(() => (
  <>
    <Composition id="spotify" component={Spotify009} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />
    <Composition id="cover" component={SpotifyCover} width={W} height={H} fps={FPS} durationInFrames={1} />
  </>
));
