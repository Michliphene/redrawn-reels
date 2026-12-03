/**
 * RECEIPTS #010 — "What Ferrari makes on every car", built in raea (Bevy through raea/3d).
 * Only the text comes from public/episodes/ferrari-10: the voice, its word timings and the sourced figures
 * (SOURCES.md, Ferrari FY2025 results, € millions; per car and per €10: "our calc.").
 *
 *   ONE OBJECT: a stack of €10 in coins, 100 discs of 10¢, on a plinth beside a red car (no badge) on a turntable.
 *   It is split twice, in the world, disc by disc:
 *     where it goes         4.83 making what it sells · 1.29 research · 0.93 selling, admin & the rest ·
 *                           2.95 Ferrari keeps                                       (cost → keep beats)
 *     where it comes from   8.40 cars & parts · 0.45 other · 1.15 sponsors, F1 & brand  (brand beat)
 *   Disc counts at 10¢ (48 · 13 · 9 · 30 and 84 · 5 · 11) are the nearest split that still adds to 100; the amounts on
 *   screen are exact. The callout column hangs on the RIGHT (amount + label, a hairline to each slice), as in the series.
 *   BACKDROPS (Nano Banana, art/): a hill road at night (frame 0 → loop), a car factory (the costs, cars & parts),
 *   a pit lane at dusk (sponsors, F1, brand) — opaque unlit cards that rise from under the floor.
 * Redundancy rule: a figure is on screen once at a time; pinned figures are removed from the captions.
 */
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from "raea";
import { Bloom, DepthOfField, Entity, ToneMapping } from "raea/3d";
import { Cuboid, Cylinder, Mesh3d, Torus } from "raea/mesh";
import { Fog, StandardMaterial } from "raea/pbr";
import { AmbientLight, DirectionalLight, Shadows, SpotLight } from "raea/light";
import { Quat, Transform } from "raea/transform";
import { Camera3d } from "raea/camera";
import { LinearRgba, Srgba } from "raea/color";
import TIMINGS from "./timings.json";

/* ------------------------------------------------------------------ house tokens */
const FPS = 30, W = 1080, H = 1920;
const P = { bg: "#060A14", floor: "#121A2E", seam: "#1E2A44", ink: "#F3F6EE", muted: "#98A3BD", lime: "#C8F53C", red: "#FF6B5E", amber: "#FFB648", blue: "#7FB2FF", violet: "#B98CFF", grey: "#9AA3B5", teal: "#5ED6C4", coin: "#C9A65A", coinEdge: "#8A6E34", car: "#C8161D", tyre: "#101114", glass: "#141A27" };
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
/** `w("cost", "€4.83")` is when that word is spoken in the beat (trailing punctuation ignored). */
const w = (beat: string, word: string, n = 1) => {
  const ws = BEATS[beat].words.filter((x) => bare(x.w) === word);
  if (!ws.length) throw new Error(`cue word "${word}" not in beat ${beat}`);
  return (ws[n - 1] ?? ws[0]).start;
};
const B = (beat: string) => BEATS[beat].start;

/* ------------------------------------------------------------------ the money: €10 = 100 discs of 10¢ */
type Seg = { n: number; color: string; amount: string; label: string; at: number; keep?: boolean };
type Split = { id: string; segs: Seg[]; from: number; to: number };
const COSTS: Split = { id: "cost", from: B("cost"), to: DUR, segs: [
  { n: 48, color: P.red, amount: "€4.83", label: "making what it sells", at: w("cost", "€4.83") },
  { n: 13, color: P.blue, amount: "€1.29", label: "R&D · road & track", at: w("company", "€1.29") },
  { n: 9, color: P.violet, amount: "93¢", label: "selling & admin", at: w("company", "93¢") },
  { n: 30, color: P.lime, amount: "€2.95", label: "Ferrari keeps", at: w("keep", "€2.95"), keep: true },
] };
const REVENUE: Split = { id: "rev", from: B("brand") - 0.1, to: B("percar") + 0.2, segs: [
  { n: 84, color: P.teal, amount: "€8.40", label: "cars & parts", at: B("brand") - 0.1 },
  { n: 5, color: P.grey, amount: "45¢", label: "other", at: B("brand") + 0.15 },
  { n: 11, color: P.amber, amount: "€1.15", label: "sponsors, F1 & brand", at: w("brand", "Sponsors") + 0.25 },
] };
const segOf = (s: Split, i: number) => { let c = 0; for (let k = 0; k < s.segs.length; k++) { c += s.segs[k].n; if (i < c) return k; } return s.segs.length - 1; };
const first = (s: Split, k: number) => s.segs.slice(0, k).reduce((a, g) => a + g.n, 0);
const N = 100, DH = 0.075, R = 1.25, BASE = 0.24, SX = 0;
const discY = (i: number) => BASE + (i + 0.5) * DH;
const segMid = (s: Split, k: number) => BASE + (first(s, k) + s.segs[k].n / 2) * DH;
const TOP = BASE + N * DH;
const KEEP0 = first(COSTS, 3); // the 30 discs of profit

/* ------------------------------------------------------------------ the car on its turntable */
const CAR: V3 = [-1.4, 0, -7.2], CAR_S = 1.35, TT_R = 3.6, TT_H = 0.16;
// two full turns over the reel, so the last frame meets frame 0
const carYaw = (t: number) => 0.9 + (4 * Math.PI * t) / DUR;
const CAR_TOP = TT_H + 1.05 * CAR_S;

/* ------------------------------------------------------------------ camera */
type Shot = { t: number; pos: V3; look: V3; fov: number };
const shot = (t: number, target: V3, yaw: number, pitch: number, dist: number, fov = 30): Shot => {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return { t, look: target, fov, pos: [target[0] + dist * Math.sin(y) * Math.cos(p), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(y) * Math.cos(p)] };
};
const close = (t: number, yaw = -12, y = 3.9) => shot(t, [SX + 2.7, y, 0], yaw, 8, 34);
const onCar = (t: number, yaw: number, pitch: number, dist: number, dy = 0) => shot(t, [CAR[0] - 1.2, 1.0 + dy, CAR[2] + 0.6], yaw, pitch, dist);
// frame 0: the stack in front, the car behind it on the right, the figure on the left
const HERO = shot(0, [SX - 3.3, 3.3, -1.6], -14, 9, 40);
const SHOTS: Shot[] = [
  HERO,
  onCar(w("hook", "every") - 0.3, -18, 12, 24, 0.6),                          // "every car": over to the car
  shot(B("twist") - 0.1, [SX - 1.2, 5.2, -0.8], 14, 11, 40),                  // a wider orbit: fewer cars
  onCar(B("total") - 0.1, -26, 16, 26, 0.8),                                    // the car, the count
  onCar(B("order") - 0.1, -30, 7, 19, 0.4),                                    // low on the car: the order book
  close(B("cost") - 0.2),
  close(B("company") - 0.1, -20, 5.6),                                         // up the stack, the thin slices
  shot(B("keep") - 0.2, [SX, TOP - 1.1, 0], -6, 16, 21),                       // into the lime top
  shot(w("keep", "€2.1B") - 0.2, [SX + 1.0, 3.6, -0.6], 8, 10, 40),            // pull back: the whole year
  close(B("brand") - 0.15, 4, 5.0),                                            // where it comes from
  onCar(B("percar") - 0.1, -42, 20, 24, 0.6),                                   // per car shipped
  onCar(w("point", "sells") - 0.2, -8, 10, 20, 0.4),                           // "every car for more"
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
/** Colour of disc i: the profit lit on the hook, the cost split, then the revenue split over it (brand beat). */
function discLook(i: number, t: number): { color: string; e: number; lit: string; dx: number } {
  let color = P.coin, e = 0, lit = P.amber, dx = 0;
  // hook: the 30 profit discs are lit from frame 0, and go dark on "fewer cars"
  if (t < COSTS.from) {
    if (i >= KEEP0) { const h = 1 - ramp(t, w("twist", "fewer"), 0.35); color = hexMix(color, P.lime, h); e = 1.4 * h; lit = P.lime; }
    return { color, e, lit, dx };
  }
  // last second: back to plain coins with the profit lit, exactly as on frame 0
  const endLit = i >= KEEP0 ? ramp(t, DUR - 1.9, 0.6) : 0;
  if (endLit > 0) return { color: hexMix(P.coin, P.lime, endLit), e: 1.4 * endLit, lit: P.lime, dx: 0 };
  const drain = 1 - ramp(t, DUR - 1.9, 0.6);
  // cost split, bottom-up wave per slice
  const k = segOf(COSTS, i), g = COSTS.segs[k];
  const c = ramp(t, g.at + (i - first(COSTS, k)) * 0.008, 0.25) * drain;
  if (c > 0) {
    color = hexMix(color, g.color, c); lit = g.color;
    e = (g.keep ? 1.6 + 1.6 * Math.max(pulse(t, w("keep", "12%"), 0.7), pulse(t, w("ask", "list"), 0.7)) : 0.28) * c;
    // "goes into making what it sells": the cost discs slide toward the car, then settle back
    if (k === 0) dx = 0.55 * Math.sin(Math.PI * ramp(t, w("cost", "goes") - 0.2, 1.1)) * (1 + 0.15 * Math.sin(i));
  }
  // where it comes from (brand beat): the revenue split over the stack, the sponsors slice lit
  const rv = win(t, REVENUE.from, REVENUE.to, 0.01, 0.4);
  if (rv > 0) {
    const k2 = segOf(REVENUE, i), g2 = REVENUE.segs[k2];
    const c2 = ramp(t, g2.at + (i - first(REVENUE, k2)) * 0.006, 0.25) * rv;
    color = hexMix(color, g2.color, c2); e = lerp(e, 0.3, c2); if (c2 > 0.5) lit = g2.color;
    const lift = win(t, w("brand", "Sponsors"), B("percar"), 0.3, 0.3) * rv;
    if (lift > 0) {
      const em = lerp(1, k2 === 2 ? 1.6 : 0.35, lift);
      if (em < 1) color = hexMix(P.bg, color, lerp(0.18, 1, em));
      else e += 0.9 * (em - 1);
      return { color, e: e * Math.max(em, 0.3), lit, dx: 0 };
    }
    return { color, e, lit, dx: 0 };
  }
  // emphasis: one slice at a time
  const em = emphasis(t, k);
  if (em < 1) color = hexMix(P.bg, color, lerp(0.18, 1, em));
  else e += 0.9 * (em - 1) * c;
  return { color, e: e * Math.max(em, 0.3), lit, dx };
}
/** 1 normal, <1 dimmed, >1 lit. */
function emphasis(t: number, k: number) {
  const keep = Math.max(win(t, B("keep"), w("keep", "€2.1B"), 0.3, 0.3), win(t, B("point"), DUR - 1.9, 0.3, 0.4));
  if (keep > 0) return lerp(1, k === 3 ? 1.6 : 0.4, keep);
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
    // the stack is struck when "€10" is followed ("Now follow €10")
    const pop = 1 + 0.05 * pulse(t, w("cost", "€10") + i * 0.004, 0.3);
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

/** A generic red sports car (no badge, no brand shape) on a turntable behind the stack. It turns twice over the reel;
 *  its lamps flash on "every car" (hook), on "13,640" and on "more" (point). */
function Car({ t }: { t: number }) {
  const flash = Math.max(pulse(t, w("hook", "every"), 0.6), pulse(t, w("total", "13,640"), 0.6), pulse(t, w("point", "more", 2), 0.6));
  const hop = 0.06 * pulse(t, w("point", "more", 2), 0.45);
  const paint = <StandardMaterial base_color={P.car} perceptual_roughness={0.22} metallic={0.55} clearcoat={1} />;
  const glass = <StandardMaterial base_color={P.glass} perceptual_roughness={0.08} metallic={0.6} />;
  const part = (name: string, pos: V3, half: V3, mat: JSX.Element, rz = 0) => (
    <Mesh3d key={name} name={name} allowOverlap transform={Transform.fromXyz(...pos).withRotation(Quat.fromEuler("XYZ", 0, 0, rz))}>
      <Cuboid half_size={half} />
      {mat}
    </Mesh3d>
  );
  const wheel = (x: number, z: number) => (
    <Entity key={`w-${x}-${z}`} transform={Transform.fromXyz(x, 0.36, z).withRotation(Quat.fromEuler("XYZ", Math.PI / 2, 0, 0))}>
      <Mesh3d name={`tyre-${x}-${z}`} allowOverlap transform={Transform.fromXyz(0, 0, 0)}>
        <Cylinder radius={0.36} half_height={0.15} />
        <StandardMaterial base_color={P.tyre} perceptual_roughness={0.85} />
      </Mesh3d>
      <Mesh3d name={`rim-${x}-${z}`} allowOverlap transform={Transform.fromXyz(0, 0, 0)}>
        <Cylinder radius={0.23} half_height={0.16} />
        <StandardMaterial base_color="#C9CDD6" perceptual_roughness={0.2} metallic={1} />
      </Mesh3d>
    </Entity>
  );
  const lamp = (hex: string, k: number) => <StandardMaterial base_color={hex} emissive={glow(hex, k)} />;
  return (
    <>
      <Mesh3d name="turntable" transform={Transform.fromXyz(CAR[0], TT_H / 2, CAR[2])}>
        <Cylinder radius={TT_R} half_height={TT_H / 2} />
        <StandardMaterial base_color="#1A2440" perceptual_roughness={0.4} metallic={0.2} />
      </Mesh3d>
      <Mesh3d name="turntable-ring" allowOverlap transform={Transform.fromXyz(CAR[0], TT_H + 0.004, CAR[2]).withRotation(Quat.fromEuler("XYZ", Math.PI / 2, 0, 0))}>
        <Torus major_radius={TT_R - 0.12} minor_radius={0.02} />
        <StandardMaterial base_color={P.amber} emissive={glow(P.amber, 0.6)} />
      </Mesh3d>
      <Entity transform={Transform.fromXyz(CAR[0], TT_H + hop, CAR[2]).withRotation(Quat.fromEuler("XYZ", 0, carYaw(t), 0)).withScale([CAR_S, CAR_S, CAR_S])}>
        {part("body", [0, 0.44, 0], [2.05, 0.22, 0.86], paint)}
        {part("nose", [1.42, 0.62, 0], [0.68, 0.07, 0.84], paint, -0.16)}
        {part("deck", [-1.38, 0.67, 0], [0.68, 0.07, 0.84], paint, 0.04)}
        {part("cabin", [-0.22, 0.83, 0], [0.74, 0.18, 0.7], glass)}
        {part("screen", [0.66, 0.8, 0], [0.34, 0.025, 0.68], glass, -0.52)}
        {part("roof", [-0.25, 1.015, 0], [0.6, 0.012, 0.62], paint)}
        {part("intake", [-0.55, 0.42, 0], [0.42, 0.08, 0.87], <StandardMaterial base_color="#0B0C10" perceptual_roughness={0.6} />)}
        {part("splitter", [1.98, 0.24, 0], [0.12, 0.03, 0.84], <StandardMaterial base_color="#0B0C10" perceptual_roughness={0.6} />)}
        {part("lamp-l", [2.04, 0.54, 0.56], [0.03, 0.045, 0.2], lamp("#FFF4DC", 1.6 + 5 * flash))}
        {part("lamp-r", [2.04, 0.54, -0.56], [0.03, 0.045, 0.2], lamp("#FFF4DC", 1.6 + 5 * flash))}
        {part("tail-l", [-2.04, 0.58, 0.56], [0.03, 0.04, 0.22], lamp("#FF2A2A", 1.8 + 4 * flash))}
        {part("tail-r", [-2.04, 0.58, -0.56], [0.03, 0.04, 0.22], lamp("#FF2A2A", 1.8 + 4 * flash))}
        {[[1.3, 0.8], [1.3, -0.8], [-1.3, 0.8], [-1.3, -0.8]].map(([x, z]) => wheel(x, z))}
      </Entity>
    </>
  );
}

/** AI backdrops (art/, Nano Banana in the Gemini app): opaque unlit cards, the picture flipped in setup.sh (a Cuboid's
 *  front face maps it upside down). The next card rises from under the floor in front of the last; frame 0 = the road. */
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
  const factory = Math.max(rise(B("cost") - 0.3, B("brand") - 0.3), rise(B("percar") - 0.3, B("point") - 0.3));
  const track = rise(B("brand") - 0.2, B("percar") - 0.3);
  const y = 7, park = BG_H + 4;
  const k = (BG_Z - cam.pos[2]) / (cam.look[2] - cam.pos[2]);
  const cx = 0.85 * (cam.pos[0] + (cam.look[0] - cam.pos[0]) * k);
  return (
    <>
      <Card name="bg-road" src="art/bg-road.png" pos={[cx, y, BG_Z]} />
      <Card name="bg-factory" src="art/bg-factory.png" pos={[cx, y - (1 - factory) * park, BG_Z + 0.4]} />
      <Card name="bg-track" src="art/bg-track.png" pos={[cx, y - (1 - track) * park, BG_Z + 0.8]} />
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
  const s = t >= COSTS.from && t < w("keep", "€2.1B") - 0.25 ? COSTS : t >= REVENUE.from && t < B("percar") - 0.2 ? REVENUE : null;
  if (!s) return null;
  const fade = Math.min(ramp(t, s.from + 0.6, 0.25), s === REVENUE ? 1 - ramp(t, B("percar") - 0.45, 0.25) : 1 - ramp(t, w("keep", "€2.1B") - 0.5, 0.25));
  // in the close-up on the lime top only the profit row stays (the other slices are below the frame)
  const keepOnly = s === COSTS && t >= B("keep") - 0.2;
  const only = (k: number) => !keepOnly || !!s.segs[k].keep;
  const ys = s.segs.map((_, k) => project(cam, [SX, segMid(s, k), 0])[1]);
  const idx = s.segs.map((_, k) => k).filter(only);
  const rows = ys.slice();
  for (let j = 1; j < idx.length; j++) rows[idx[j]] = Math.min(rows[idx[j]], rows[idx[j - 1]] - ROW_GAP);
  const lift = Math.max(0, (s === REVENUE ? 620 : CALL_TOP) - rows[idx[idx.length - 1]]);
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
        const big = !!g.keep || (s === COSTS && k === 0) || (s === REVENUE && k === 2);
        const col = g.keep ? P.lime : hexMix(g.color, P.ink, 0.2);
        return (
          <div key={k}>
            <div style={abs(keepOnly ? SAFE.left : CALL_X, keepOnly ? 560 : y - 56, { width: keepOnly ? 420 : SAFE.right - CALL_X, opacity: o })}>
              <div style={{ ...display(big ? 88 : 64, col), transform: `scale(${popS(t, g.at)})`, transformOrigin: "left bottom", height: big ? 84 : 62, marginTop: big ? -22 : 0 }}>{g.amount}</div>
              <div style={{ ...mono(28, hexMix(g.color, P.ink, 0.5)), marginTop: 6, whiteSpace: "nowrap", textShadow: shade }}>{g.label}</div>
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

function Overlay({ t }: { t: number }) {
  const titleO = COVER ? 1 : Math.max(1 - ramp(t, w("hook", "€155,000") + 0.5, 0.25), ramp(t, DUR - 0.75, 0.3));
  // "€155,000" on the left: frame 0 and the last second, same place (the loop meets frame 0)
  const carO = Math.max(1 - ramp(t, w("twist", "fewer"), 0.3), ramp(t, DUR - 1.15, 0.25));
  const carS = 1 + 0.08 * pulse(t, w("hook", "€155,000"));
  const fewO = win(t, B("twist") - 0.05, B("total"), 0.2, 0.25), fewA = ramp(t, w("twist", "fewer"), 0.15), fewB = ramp(t, w("twist", "purpose"), 0.15);
  const cntO = win(t, w("total", "13,640") - 0.05, B("order"), 0.15, 0.25), cntB = ramp(t, w("total", "112"), 0.15);
  const salesO = win(t, w("total", "€7.1B") - 0.05, B("order"), 0.15, 0.25);
  const orderO = win(t, w("order", "order"), B("cost") - 0.05, 0.2, 0.25), orderB = ramp(t, w("order", "2027"), 0.15);
  const yearProfitO = win(t, w("keep", "€2.1B"), B("brand"), 0.15, 0.25), upB = ramp(t, w("keep", "12%"), 0.15);
  const brandO = win(t, w("brand", "€820M") - 0.05, B("percar") - 0.1, 0.15, 0.25), brandB = ramp(t, w("brand", "22%"), 0.15);
  const perO = win(t, B("percar"), B("point") - 0.05, 0.2, 0.25), perN = ramp(t, w("percar", "€440,000"), 0.15), perB = ramp(t, w("percar", "6%"), 0.15);
  const tag = t >= B("cost") && t < w("keep", "€2.1B") ? "where €10 goes · 2025" : t >= B("brand") && t < B("percar") ? "where €10 comes from · 2025" : "Ferrari · all of 2025";
  const tagO = Math.min(ramp(t, B("twist"), 0.3), 1 - ramp(t, DUR - 2.0, 0.3)) * (fewO > 0.5 || cntO > 0.5 || orderO > 0.5 || yearProfitO > 0.5 || brandO > 0.5 || perO > 0.5 ? 0 : 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{FONTS}</style>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 640, backgroundImage: "linear-gradient(180deg, rgba(6,10,20,0.88) 0%, rgba(6,10,20,0.55) 55%, rgba(6,10,20,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 1130, width: W, height: 790, backgroundImage: "linear-gradient(180deg, rgba(6,10,20,0) 0%, rgba(6,10,20,0.78) 20%, rgba(6,10,20,0.86) 100%)" }} />

      <div style={abs(SAFE.left, SAFE.top, { display: "flex", alignItems: "center", gap: 16 })}>
        <div style={{ ...mono(28, P.bg), background: P.lime, padding: "9px 14px 8px 17px", borderRadius: 4, letterSpacing: "0.2em" }}>RECEIPTS</div>
        <div style={mono(28, P.lime)}>#010</div>
      </div>
      {titleO > 0.01 && (
        <div style={abs(SAFE.left, 324, { width: 900, opacity: titleO })}>
          <div style={display(104)}>What Ferrari<br />makes on<br />every car</div>
        </div>
      )}
      {tagO > 0.01 && titleO < 0.5 && <div style={abs(SAFE.left, 330, { ...mono(28, P.muted), opacity: tagO, textShadow: shade })}>{tag}</div>}

      {carO > 0.01 && (
        <div style={abs(SAFE.left, 660, { opacity: carO, transform: `scale(${carS})`, transformOrigin: "left center" })}>
          <div style={display(128, P.lime)}>€155,000</div>
          <div style={{ ...mono(30, P.lime), marginTop: 10, textShadow: shade }}>operating profit per car · 2025</div>
        </div>
      )}
      {fewO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: fewO })}>
          <div style={{ ...mono(30, P.amber), textShadow: shade }}>2025 vs 2024</div>
          <div style={{ ...display(96, P.ink), marginTop: 10, opacity: fewA }}>fewer cars</div>
          <div style={{ ...display(96, P.amber), marginTop: 6, opacity: fewB, transform: `scale(${popS(t, w("twist", "purpose"))})`, transformOrigin: "left bottom" }}>on purpose</div>
        </div>
      )}
      {cntO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: cntO, transform: `scale(${popS(t, w("total", "13,640"))})`, transformOrigin: "left bottom" })}>
          <div style={display(120, P.ink)}>13,640</div>
          <div style={{ ...mono(28, P.muted), marginTop: 8, textShadow: shade }}>cars shipped · 2025</div>
          <div style={{ ...mono(30, P.red), marginTop: 8, opacity: cntB, textShadow: shade }}>112 fewer than 2024</div>
        </div>
      )}
      {salesO > 0.01 && (
        <div style={abs(SAFE.left, 640, { opacity: salesO, transform: `scale(${popS(t, w("total", "€7.1B"))})`, transformOrigin: "left bottom" })}>
          <div style={display(110, P.teal)}>€7.1B</div>
          <div style={{ ...mono(28, hexMix(P.teal, P.ink, 0.5)), marginTop: 8, textShadow: shade }}>sales · 2025 · up 7%</div>
        </div>
      )}
      {orderO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: orderO })}>
          <div style={{ ...mono(30, P.muted), textShadow: shade }}>the order book runs to</div>
          <div style={{ ...display(120, P.amber), marginTop: 12, opacity: orderB, transform: `scale(${popS(t, w("order", "2027"))})`, transformOrigin: "left bottom" }}>end of 2027</div>
        </div>
      )}
      {yearProfitO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: yearProfitO, transform: `scale(${popS(t, w("keep", "€2.1B"))})`, transformOrigin: "left bottom" })}>
          <div style={display(120, P.lime)}>€2.1B</div>
          <div style={{ ...mono(28, P.lime), marginTop: 8, textShadow: shade }}>operating profit · 2025<span style={{ opacity: upB }}> · up 12%</span></div>
        </div>
      )}
      {brandO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: brandO, transform: `scale(${popS(t, w("brand", "€820M"))})`, transformOrigin: "left bottom" })}>
          <div style={display(110, P.amber)}>€820M</div>
          <div style={{ ...mono(28, P.amber), marginTop: 8, textShadow: shade }}>sponsors · F1 · brand<br /><span style={{ opacity: brandB }}>up 22%</span></div>
        </div>
      )}
      {perO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: perO })}>
          <div style={{ ...mono(28, P.muted), textShadow: shade }}>cars & parts sales, per car shipped</div>
          <div style={{ ...display(140, P.teal), marginTop: 14, opacity: perN, transform: `scale(${popS(t, w("percar", "€440,000"))})`, transformOrigin: "left bottom" }}>€440,000</div>
          <div style={{ ...mono(30, P.lime), marginTop: 10, opacity: perB, textShadow: shade }}>up 6% vs 2024</div>
        </div>
      )}

      {!COVER && <Captions t={t} />}
      <div style={abs(SAFE.left, 1372, { ...mono(28, P.muted), letterSpacing: "0.02em", width: SAFE.railX - SAFE.left, whiteSpace: "nowrap" })}>Ferrari FY2025 results · per car, €10: our calc.</div>
    </AbsoluteFill>
  );
}

/** Captions from the transcript. Figures already on screen are NOT repeated here (one figure, one place). */
const HIDE = new Set(["hook:€155,000", "total:13,640", "total:112", "total:€7.1B", "order:2027", "cost:€10", "cost:€4.83", "company:€1.29", "company:93¢",
  "keep:€2.95", "keep:€2.1B", "keep:12%", "brand:€820M", "brand:22%", "percar:€440,000", "percar:6%"]);
// "up" before a hidden percentage would hang alone at the end of a line
const isHidden = (beat: string, x: Word) => HIDE.has(`${beat}:${bare(x.w)}`) || (bare(x.w) === "up" && ["keep", "brand", "percar"].includes(beat));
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
const KEYWORDS = ["fewer", "purpose", "left", "profit", "more"];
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
/** COVER: one frame of the hook (the title, "€155,000", the car) with no captions. */
let COVER = false;
const COVER_T = 2.0;
function Ferrari010() {
  const f = useCurrentFrame();
  const t = COVER ? COVER_T : f / FPS;
  const cam = cameraAt(t);
  const focus = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]);
  const sfx: [number, string, number][] = [[0, "boom", 0.35], ...SHOTS.slice(1, -1).map((s) => [s.t + 0.1, "whoosh", 0.3] as [number, string, number]),
    [w("hook", "€155,000"), "stamp", 0.5], [w("twist", "purpose"), "stamp", 0.45], [w("total", "13,640"), "pop", 0.42], [w("total", "€7.1B"), "rumble", 0.4],
    [w("order", "2027"), "stamp", 0.45],
    ...COSTS.segs.map((g) => [g.at, g.keep ? "stamp" : "pop", g.keep ? 0.55 : 0.42] as [number, string, number]),
    [w("keep", "€2.1B"), "rumble", 0.4], [w("brand", "€820M"), "pop", 0.45], [w("percar", "€440,000"), "stamp", 0.5], [w("point", "more", 2), "pop", 0.4]];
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
      <SpotLight transform={Transform.fromXyz(CAR[0] + 2, 12, CAR[2] + 6).lookingAt([CAR[0], 0.8, CAR[2]])} intensity={4000000} outer_angle={0.5} inner_angle={0.2} color="#FFF1E0" />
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
      <Car t={t} />
      <Stack t={t} />

      <Overlay t={t} />
      <Callouts t={t} cam={cam} />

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

function FerrariCover() { COVER = true; return <Ferrari010 />; }
registerRoot(() => (
  <>
    <Composition id="ferrari" component={Ferrari010} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />
    <Composition id="cover" component={FerrariCover} width={W} height={H} fps={FPS} durationInFrames={1} />
  </>
));
