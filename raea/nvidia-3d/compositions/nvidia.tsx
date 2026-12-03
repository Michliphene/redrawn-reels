/**
 * RECEIPTS #011 — "What Nvidia keeps of every $10", built in raea (Bevy through raea/3d).
 * Only the text comes from public/episodes/nvidia-10: the voice, its word timings and the sourced figures
 * (SOURCES.md, NVIDIA fiscal 2026 results, $ millions; per $10: "our calc.").
 *
 *   ONE OBJECT: a stack of $10 in coins, 100 discs of 10¢, on a plinth beside a giant chip on a stand (no logo).
 *   It is split twice, in the world, disc by disc:
 *     where it comes from   8.97 data center · 0.29 other · 0.74 gaming          (gaming → dc beats)
 *     where it goes         2.89 chips & systems · 0.86 research · 0.21 selling & admin · 6.04 Nvidia keeps
 *   Disc counts at 10¢ (90 · 3 · 7 and 29 · 9 · 2 · 60) are the nearest split that still adds to 100; the amounts on
 *   screen are exact. The callout column hangs on the RIGHT (amount + label, a hairline to each slice), as in the series.
 *   BACKDROPS (Nano Banana, art/): a data center at night (frame 0 → loop), a gamer's room (gaming), a chip clean room
 *   (the costs) — opaque unlit cards that rise from under the floor.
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
const P = { bg: "#060A14", floor: "#121A2E", seam: "#1E2A44", ink: "#F3F6EE", muted: "#98A3BD", lime: "#C8F53C", red: "#FF6B5E", amber: "#FFB648", blue: "#7FB2FF", violet: "#B98CFF", grey: "#9AA3B5", teal: "#5ED6C4", coin: "#C9A65A", coinEdge: "#8A6E34", pcb: "#16352A", gold: "#D9AE4E", steel: "#B9BEC8" };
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
/** `w("cost", "$2.89")` is when that word is spoken in the beat (trailing punctuation ignored). */
const w = (beat: string, word: string, n = 1) => {
  const ws = BEATS[beat].words.filter((x) => bare(x.w) === word);
  if (!ws.length) throw new Error(`cue word "${word}" not in beat ${beat}`);
  return (ws[n - 1] ?? ws[0]).start;
};
const B = (beat: string) => BEATS[beat].start;

/* ------------------------------------------------------------------ the money: $10 = 100 discs of 10¢ */
type Seg = { n: number; color: string; amount: string; label: string; at: number; keep?: boolean };
type Split = { id: string; segs: Seg[]; from: number; to: number };
const REVENUE: Split = { id: "rev", from: w("gaming", "74¢") - 0.1, to: B("cost") + 0.2, segs: [
  { n: 90, color: P.teal, amount: "$8.97", label: "data center", at: w("dc", "$9") },
  { n: 3, color: P.grey, amount: "29¢", label: "other", at: w("dc", "$9") + 0.3 },
  { n: 7, color: P.amber, amount: "74¢", label: "gaming", at: w("gaming", "74¢") },
] };
const COSTS: Split = { id: "cost", from: B("cost"), to: DUR, segs: [
  { n: 29, color: P.red, amount: "$2.89", label: "chips & systems", at: w("cost", "$2.89") },
  { n: 9, color: P.blue, amount: "86¢", label: "research", at: w("company", "86¢") },
  { n: 2, color: P.violet, amount: "21¢", label: "selling & admin", at: w("company", "21¢") },
  { n: 60, color: P.lime, amount: "$6.04", label: "Nvidia keeps", at: w("keep", "$6.04"), keep: true },
] };
const segOf = (s: Split, i: number) => { let c = 0; for (let k = 0; k < s.segs.length; k++) { c += s.segs[k].n; if (i < c) return k; } return s.segs.length - 1; };
const first = (s: Split, k: number) => s.segs.slice(0, k).reduce((a, g) => a + g.n, 0);
const N = 100, DH = 0.075, R = 1.25, BASE = 0.24, SX = 0;
const discY = (i: number) => BASE + (i + 0.5) * DH;
const segMid = (s: Split, k: number) => BASE + (first(s, k) + s.segs[k].n / 2) * DH;
const TOP = BASE + N * DH;
const KEEP0 = first(COSTS, 3); // the 60 discs of profit
const FERRARI0 = N - 30;       // twist: Ferrari keeps €2.95 of €10, the top 30 discs

/* ------------------------------------------------------------------ the chip on its stand */
const CHIP: V3 = [-1.6, 0, -7.4], CHIP_Y = 2.6, CHIP_TILT = 1.05;
// a gentle sway (two cycles over the reel), so the last frame meets frame 0
const chipYaw = (t: number) => 0.35 + 0.3 * Math.sin((4 * Math.PI * t) / DUR);

/* ------------------------------------------------------------------ camera */
type Shot = { t: number; pos: V3; look: V3; fov: number };
const shot = (t: number, target: V3, yaw: number, pitch: number, dist: number, fov = 30): Shot => {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return { t, look: target, fov, pos: [target[0] + dist * Math.sin(y) * Math.cos(p), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(y) * Math.cos(p)] };
};
const close = (t: number, yaw = -12, y = 3.9) => shot(t, [SX + 2.7, y, 0], yaw, 8, 34);
const onChip = (t: number, yaw: number, pitch: number, dist: number, dy = 0) => shot(t, [CHIP[0] - 1.0, CHIP_Y + dy, CHIP[2] + 0.6], yaw, pitch, dist);
// frame 0: the stack in front on the right, the chip behind it, the figure on the left
const HERO = shot(0, [SX - 3.3, 3.3, -1.6], -14, 9, 40);
const SHOTS: Shot[] = [
  HERO,
  shot(w("hook", "$10") - 0.3, [SX - 1.0, TOP - 1.6, 0], -8, 18, 26),            // into the lime top: what it keeps
  shot(B("twist") - 0.1, [SX - 1.2, 5.2, -0.8], 14, 11, 40),                  // a wider orbit: Ferrari's share marked
  onChip(B("total") - 0.1, -24, 10, 22, 0.2),                                  // the chip: what it sells
  close(B("gaming") - 0.1, -12, 6.0),                                          // where it comes from
  close(B("cost") - 0.2),
  close(B("company") - 0.1, -20, 5.6),                                         // up the stack, the thin slices
  shot(B("keep") - 0.2, [SX, TOP - 2.0, 0], -6, 14, 26),                       // into the lime top
  shot(w("keep", "$130B") - 0.2, [SX + 1.0, 3.6, -0.6], 8, 10, 40),            // pull back: the whole year
  onChip(B("who") - 0.1, -36, 16, 24, 0.2),                                    // the chip: who buys it
  onChip(w("point", "sells") - 0.3, -8, 6, 18, 0.1),                           // the shovels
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
/** Colour of disc i: the profit lit on the hook, the revenue split (gaming, dc), then the cost split. */
function discLook(i: number, t: number): { color: string; e: number; lit: string; dx: number } {
  let color = P.coin, e = 0, lit = P.amber, dx = 0;
  if (t < COSTS.from) {
    // hook: the 60 profit discs are lit from frame 0; on "twice what Ferrari keeps" only the top 30 stay lime
    // (Ferrari's €2.95), the 30 below turn amber; all go back to coin as the year's sales come in
    if (i >= KEEP0) {
      const h = 1 - ramp(t, B("total") + 0.3, 0.4);
      const fer = i < FERRARI0 ? win(t, w("twist", "twice"), B("total") + 0.3, 0.25, 0.3) : 0;
      color = hexMix(color, hexMix(P.lime, P.amber, fer), h); e = (1.4 - 0.9 * fer) * h; lit = fer > 0.5 ? P.amber : P.lime;
    }
    // where it comes from: gamers first (the top 7), then data centers fill the rest
    const rv = win(t, REVENUE.from, REVENUE.to, 0.01, 0.4);
    if (rv > 0) {
      const k = segOf(REVENUE, i), g = REVENUE.segs[k];
      const c = ramp(t, g.at + (k === 0 ? i * 0.006 : (i - first(REVENUE, k)) * 0.02), 0.25) * rv;
      color = hexMix(color, g.color, c); e = Math.max(e * (1 - c), (k === 2 ? 0.6 : 0.3) * c); if (c > 0.5) lit = g.color;
    }
    return { color, e, lit, dx };
  }
  // last second: back to plain coins with the profit lit, exactly as on frame 0
  const endLit = i >= KEEP0 ? ramp(t, DUR - 1.9, 0.6) : 0;
  if (endLit > 0) return { color: hexMix(P.coin, P.lime, endLit), e: 1.4 * endLit, lit: P.lime, dx: 0 };
  const drain = 1 - ramp(t, DUR - 1.9, 0.6);
  const k = segOf(COSTS, i), g = COSTS.segs[k];
  const c = ramp(t, g.at + (i - first(COSTS, k)) * 0.008, 0.25) * drain;
  if (c > 0) {
    color = hexMix(color, g.color, c); lit = g.color;
    e = (g.keep ? 1.6 + 1.6 * Math.max(pulse(t, w("day", "day"), 0.7), pulse(t, w("point", "shovels"), 0.7)) : 0.28) * c;
    // "building the chips and systems": the cost discs slide toward the chip, then settle back
    if (k === 0) dx = -0.55 * Math.sin(Math.PI * ramp(t, w("cost", "Building") - 0.2, 1.1)) * (1 + 0.15 * Math.sin(i));
  }
  const em = emphasis(t, k);
  if (em < 1) color = hexMix(P.bg, color, lerp(0.18, 1, em));
  else e += 0.9 * (em - 1) * c;
  return { color, e: e * Math.max(em, 0.3), lit, dx };
}
/** 1 normal, <1 dimmed, >1 lit. */
function emphasis(t: number, k: number) {
  const keep = Math.max(win(t, B("keep"), B("who"), 0.3, 0.3), win(t, B("point"), DUR - 1.9, 0.3, 0.4));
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
    // the stack is struck when "$10" is followed ("Now follow $10")
    const pop = 1 + 0.05 * pulse(t, w("cost", "$10") + i * 0.004, 0.3);
    const tilt = ((i * 37) % 11) / 11 - 0.5; // stacked by hand: each coin a little off-centre
    out.push(
      <Mesh3d key={`d-${i}`} name={`disc-${i}`} allowOverlap transform={Transform.fromXyz(SX + tilt * 0.05 + d.dx, discY(i), ((i * 53) % 7) / 7 * 0.04 - 0.02).withRotation(Quat.fromEuler("XYZ", 0, i * 0.61, 0)).withScale([pop, 1, pop])}>
        <Cylinder radius={R} half_height={DH / 2 - 0.006} />
        <StandardMaterial base_color={d.color} perceptual_roughness={0.32} metallic={d.color === P.coin ? 0.85 : 0.35} emissive={glow(d.lit, d.e)} />
      </Mesh3d>,
    );
    // a milled edge every $1: the stack reads as cash before it reads as a chart
    if (i % 10 === 9 && i < N - 1) out.push(
      <Mesh3d key={`r-${i}`} name={`rim-${i}`} allowOverlap transform={Transform.fromXyz(SX + d.dx, BASE + (i + 1) * DH, 0).withRotation(Quat.fromEuler("XYZ", Math.PI / 2, 0, 0))}>
        <Torus major_radius={R + 0.005} minor_radius={0.012} />
        <StandardMaterial base_color={P.coinEdge} perceptual_roughness={0.5} metallic={0.6} />
      </Mesh3d>,
    );
  }
  return <>{out}</>;
}

/** A generic AI chip (no logo, no real package layout): green substrate, gold pads, a steel lid with a glowing die
 *  grid, on a stand behind the stack. The die pulses on "chips" (total), "data centers", "shovels". */
function Chip({ t }: { t: number }) {
  const hot = Math.max(pulse(t, w("total", "chips"), 0.6), pulse(t, w("dc", "centers"), 0.6), pulse(t, w("point", "shovels"), 0.6), pulse(t, w("who", "cloud"), 0.6));
  const pads: JSX.Element[] = [];
  for (let s = 0; s < 4; s++) for (let k = 0; k < 14; k++) {
    const u = -2.08 + k * 0.32, v = 2.22;
    const [x, z] = s === 0 ? [u, v] : s === 1 ? [u, -v] : s === 2 ? [v, u] : [-v, u];
    pads.push(
      <Mesh3d key={`p-${s}-${k}`} name={`pad-${s}-${k}`} allowOverlap transform={Transform.fromXyz(x, 0.13, z)}>
        <Cuboid half_size={s < 2 ? [0.09, 0.012, 0.11] : [0.11, 0.012, 0.09]} />
        <StandardMaterial base_color={P.gold} perceptual_roughness={0.25} metallic={1} />
      </Mesh3d>,
    );
  }
  const cells: JSX.Element[] = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const k = 0.9 + 0.5 * Math.sin(t * 2.2 + a * 1.3 + b * 0.7);
    cells.push(
      <Mesh3d key={`c-${a}-${b}`} name={`cell-${a}-${b}`} allowOverlap transform={Transform.fromXyz(-0.9 + a * 0.6, 0.36, -0.9 + b * 0.6)}>
        <Cuboid half_size={[0.24, 0.012, 0.24]} />
        <StandardMaterial base_color={P.lime} emissive={glow(P.lime, (0.9 + 3.5 * hot) * k)} />
      </Mesh3d>,
    );
  }
  return (
    <>
      <Mesh3d name="chip-plinth" transform={Transform.fromXyz(CHIP[0], 0.08, CHIP[2])}>
        <Cylinder radius={3.0} half_height={0.08} />
        <StandardMaterial base_color="#1A2440" perceptual_roughness={0.4} metallic={0.2} />
      </Mesh3d>
      <Mesh3d name="chip-ring" allowOverlap transform={Transform.fromXyz(CHIP[0], 0.164, CHIP[2]).withRotation(Quat.fromEuler("XYZ", Math.PI / 2, 0, 0))}>
        <Torus major_radius={2.88} minor_radius={0.02} />
        <StandardMaterial base_color={P.lime} emissive={glow(P.lime, 0.6)} />
      </Mesh3d>
      <Mesh3d name="chip-post" transform={Transform.fromXyz(CHIP[0], CHIP_Y / 2, CHIP[2] - 0.4)}>
        <Cylinder radius={0.16} half_height={CHIP_Y / 2} />
        <StandardMaterial base_color={P.steel} perceptual_roughness={0.3} metallic={0.9} />
      </Mesh3d>
      <Entity transform={Transform.fromXyz(CHIP[0], CHIP_Y, CHIP[2]).withRotation(Quat.fromEuler("XYZ", 0, chipYaw(t), 0))}>
        <Entity transform={Transform.fromXyz(0, 0, 0).withRotation(Quat.fromEuler("XYZ", CHIP_TILT, 0, 0))}>
          <Mesh3d name="substrate" allowOverlap transform={Transform.fromXyz(0, 0, 0)}>
            <Cuboid half_size={[2.4, 0.12, 2.4]} />
            <StandardMaterial base_color={P.pcb} perceptual_roughness={0.55} metallic={0.1} />
          </Mesh3d>
          {pads}
          <Mesh3d name="lid" allowOverlap transform={Transform.fromXyz(0, 0.22, 0)}>
            <Cuboid half_size={[1.5, 0.1, 1.5]} />
            <StandardMaterial base_color={P.steel} perceptual_roughness={0.22} metallic={1} />
          </Mesh3d>
          <Mesh3d name="die" allowOverlap transform={Transform.fromXyz(0, 0.33, 0)}>
            <Cuboid half_size={[1.26, 0.008, 1.26]} />
            <StandardMaterial base_color="#0A0D12" perceptual_roughness={0.2} metallic={0.4} />
          </Mesh3d>
          {cells}
        </Entity>
      </Entity>
    </>
  );
}

/** AI backdrops (art/, Nano Banana in the Gemini app): opaque unlit cards, the picture flipped in setup.sh (a Cuboid's
 *  front face maps it upside down). The next card rises from under the floor in front of the last; frame 0 = data center. */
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
  const gamer = rise(B("gaming") - 0.3, B("dc") - 0.2);
  const fab = rise(B("cost") - 0.3, B("keep") - 0.3);
  const y = 7, park = BG_H + 4;
  const k = (BG_Z - cam.pos[2]) / (cam.look[2] - cam.pos[2]);
  const cx = 0.85 * (cam.pos[0] + (cam.look[0] - cam.pos[0]) * k);
  return (
    <>
      <Card name="bg-datacenter" src="art/bg-datacenter.png" pos={[cx, y, BG_Z]} />
      <Card name="bg-gamer" src="art/bg-gamer.png" pos={[cx, y - (1 - gamer) * park, BG_Z + 0.4]} />
      <Card name="bg-fab" src="art/bg-fab.png" pos={[cx, y - (1 - fab) * park, BG_Z + 0.8]} />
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
  const s = t >= COSTS.from && t < w("keep", "$130B") - 0.25 ? COSTS : t >= REVENUE.from && t < B("cost") - 0.2 ? REVENUE : null;
  if (!s) return null;
  const fade = Math.min(ramp(t, s.from + (s === REVENUE ? 0 : 0.6), 0.25), s === REVENUE ? 1 - ramp(t, B("cost") - 0.45, 0.25) : 1 - ramp(t, w("keep", "$130B") - 0.5, 0.25));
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
      {/* the stake: $10 above the stack, while the costs are followed */}
      {(() => { const [hx, hy] = project(cam, [SX, TOP + 0.5, 0]); const o = s === COSTS ? Math.min(fade, 1 - ramp(t, B("company") + 0.3, 0.3)) : 0; return o > 0.01 && (
        <div style={abs(hx - 160, hy - 92, { width: 320, textAlign: "center", opacity: o, ...display(84, P.ink) })}>$10</div>
      ); })()}
      {s.segs.map((g, k) => {
        const o = Math.min(ramp(t, g.at - 0.05, 0.2), fade) * (only(k) ? 1 : 1 - ramp(t, B("keep") - 0.2, 0.01));
        if (o <= 0) return null;
        const y = rows[k], ly = Math.min(1120, ys[k]);
        const [ex] = project(cam, [SX + R + 0.05, segMid(s, k), 0.3]);
        const big = !!g.keep || k === 0 || (s === REVENUE && k === 2);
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
  const titleO = COVER ? 1 : Math.max(1 - ramp(t, w("hook", "$10") + 0.4, 0.25), ramp(t, DUR - 0.75, 0.3));
  // "$6.04" on the left: frame 0 and the last second, same place (the loop meets frame 0)
  const keepO = Math.max(1 - ramp(t, B("twist") - 0.1, 0.3), ramp(t, DUR - 1.15, 0.25));
  const keepS = 1 + 0.08 * pulse(t, w("hook", "$6.04"));
  const ferO = win(t, w("twist", "twice") - 0.05, B("total"), 0.2, 0.25), ferB = ramp(t, w("twist", "Ferrari"), 0.15);
  const salesO = win(t, w("total", "$215.9B") - 0.05, B("gaming"), 0.15, 0.25), upB = ramp(t, w("total", "65%"), 0.15);
  const gameO = win(t, B("gaming"), w("gaming", "74¢") - 0.05, 0.2, 0.2);
  const yearProfitO = win(t, w("keep", "$130B"), B("day"), 0.15, 0.25);
  const dayO = win(t, B("day"), B("who") - 0.05, 0.15, 0.25);
  const whoO = win(t, w("who", "cloud") - 0.1, B("point") - 0.05, 0.2, 0.25), whoB = ramp(t, w("who", "half"), 0.15);
  const tag = t >= B("cost") && t < w("keep", "$130B") ? "where $10 goes · fiscal 2026" : t >= B("gaming") && t < B("cost") ? "where $10 comes from · fiscal 2026" : "Nvidia · year to Jan 2026";
  const tagO = Math.min(ramp(t, B("twist"), 0.3), 1 - ramp(t, DUR - 2.0, 0.3)) * (ferO > 0.5 || salesO > 0.5 || gameO > 0.5 || yearProfitO > 0.5 || dayO > 0.5 || whoO > 0.5 ? 0 : 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <style>{FONTS}</style>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 640, backgroundImage: "linear-gradient(180deg, rgba(6,10,20,0.88) 0%, rgba(6,10,20,0.55) 55%, rgba(6,10,20,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 1130, width: W, height: 790, backgroundImage: "linear-gradient(180deg, rgba(6,10,20,0) 0%, rgba(6,10,20,0.78) 20%, rgba(6,10,20,0.86) 100%)" }} />

      <div style={abs(SAFE.left, SAFE.top, { display: "flex", alignItems: "center", gap: 16 })}>
        <div style={{ ...mono(28, P.bg), background: P.lime, padding: "9px 14px 8px 17px", borderRadius: 4, letterSpacing: "0.2em" }}>RECEIPTS</div>
        <div style={mono(28, P.lime)}>#011</div>
      </div>
      {titleO > 0.01 && (
        <div style={abs(SAFE.left, 324, { width: 900, opacity: titleO })}>
          <div style={display(104)}>What Nvidia<br />keeps of<br />every $10</div>
        </div>
      )}
      {tagO > 0.01 && titleO < 0.5 && <div style={abs(SAFE.left, 330, { ...mono(28, P.muted), opacity: tagO, textShadow: shade })}>{tag}</div>}

      {keepO > 0.01 && (
        <div style={abs(SAFE.left, 660, { opacity: keepO, transform: `scale(${keepS})`, transformOrigin: "left center" })}>
          <div style={display(170, P.lime)}>$6.04</div>
          <div style={{ ...mono(30, P.lime), marginTop: 10, textShadow: shade }}>it keeps of every $10 · profit</div>
        </div>
      )}
      {ferO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: ferO })}>
          <div style={{ ...mono(30, P.muted), textShadow: shade }}>kept of every 10 in sales</div>
          <div style={{ ...display(110, P.lime), marginTop: 12 }}>Nvidia $6.04</div>
          <div style={{ ...display(110, P.amber), marginTop: 8, opacity: ferB, transform: `scale(${popS(t, w("twist", "Ferrari"))})`, transformOrigin: "left bottom" }}>Ferrari €2.95</div>
          <div style={{ ...mono(26, P.muted), marginTop: 10, opacity: ferB, textShadow: shade }}>RECEIPTS #010 · both: operating profit</div>
        </div>
      )}
      {salesO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: salesO, transform: `scale(${popS(t, w("total", "$215.9B"))})`, transformOrigin: "left bottom" })}>
          <div style={display(130, P.ink)}>$216B</div>
          <div style={{ ...mono(28, P.muted), marginTop: 8, textShadow: shade }}>sold · year to Jan 2026<span style={{ opacity: upB, color: P.lime }}> · up 65%</span></div>
        </div>
      )}
      {gameO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: gameO })}>
          <div style={{ ...mono(30, P.amber), textShadow: shade }}>it started with</div>
          <div style={{ ...display(110, P.ink), marginTop: 12 }}>graphics cards<br />for gamers</div>
        </div>
      )}
      {yearProfitO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: yearProfitO, transform: `scale(${popS(t, w("keep", "$130B"))})`, transformOrigin: "left bottom" })}>
          <div style={display(130, P.lime)}>$130B</div>
          <div style={{ ...mono(28, P.lime), marginTop: 8, textShadow: shade }}>operating profit · year to Jan 2026</div>
        </div>
      )}
      {dayO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: dayO, transform: `scale(${popS(t, w("day", "$358M"))})`, transformOrigin: "left bottom" })}>
          <div style={display(130, P.lime)}>$358M</div>
          <div style={{ ...mono(28, P.lime), marginTop: 8, textShadow: shade }}>of operating profit · a day</div>
        </div>
      )}
      {whoO > 0.01 && (
        <div style={abs(SAFE.left, 370, { opacity: whoO })}>
          <div style={{ ...mono(30, P.muted), textShadow: shade }}>big cloud companies</div>
          <div style={{ ...display(110, P.teal), marginTop: 12, opacity: whoB, transform: `scale(${popS(t, w("who", "half"))})`, transformOrigin: "left bottom" }}>just over half</div>
          <div style={{ ...mono(28, P.muted), marginTop: 10, opacity: whoB, textShadow: shade }}>of data center sales · last quarter</div>
        </div>
      )}

      {!COVER && <Captions t={t} />}
      <div style={abs(SAFE.left, 1372, { ...mono(28, P.muted), letterSpacing: "0.02em", width: SAFE.railX - SAFE.left, whiteSpace: "nowrap" })}>NVIDIA FY2026 results · per $10: our calc.</div>
    </AbsoluteFill>
  );
}

/** Captions from the transcript. Figures already on screen are NOT repeated here (one figure, one place). */
const HIDE = new Set(["hook:$6.04", "hook:$10", "total:$215.9B", "total:65%", "gaming:74¢", "gaming:$10", "dc:$9", "cost:$10", "cost:$2.89",
  "company:86¢", "company:21¢", "keep:$6.04", "keep:$130B"]);
const isHidden = (beat: string, x: Word) => HIDE.has(`${beat}:${bare(x.w)}`)
  || (beat === "hook" && x.start >= w("hook", "$6.04") - 0.01 && x.start <= w("hook", "$10") + 0.01) // "of every" with both figures pinned
  || (beat === "gaming" && x.start >= w("gaming", "74¢") - 0.01)
  || (beat === "total" && bare(x.w) === "up")
  || beat === "day"; // "$358M a day" is the header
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
const KEYWORDS = ["keeps", "twice", "gamers", "left", "profit", "shovels"];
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
/** COVER: one frame of the hook (the title, "$6.04", the lime stack) with no captions. */
let COVER = false;
const COVER_T = 0.5;
function Nvidia011() {
  const f = useCurrentFrame();
  const t = COVER ? COVER_T : f / FPS;
  const cam = cameraAt(t);
  const focus = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]);
  const sfx: [number, string, number][] = [[0, "boom", 0.35], ...SHOTS.slice(1, -1).map((s) => [s.t + 0.1, "whoosh", 0.3] as [number, string, number]),
    [w("hook", "$6.04"), "stamp", 0.5], [w("twist", "Ferrari"), "stamp", 0.45], [w("total", "$215.9B"), "rumble", 0.4],
    ...REVENUE.segs.map((g) => [g.at, "pop", 0.42] as [number, string, number]),
    ...COSTS.segs.map((g) => [g.at, g.keep ? "stamp" : "pop", g.keep ? 0.55 : 0.42] as [number, string, number]),
    [w("keep", "$130B"), "rumble", 0.4], [w("day", "$358M"), "stamp", 0.5], [w("who", "half"), "pop", 0.42], [w("point", "shovels"), "stamp", 0.45]];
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
      <SpotLight transform={Transform.fromXyz(CHIP[0] + 2, 12, CHIP[2] + 8).lookingAt([CHIP[0], CHIP_Y, CHIP[2]])} intensity={4000000} outer_angle={0.5} inner_angle={0.2} color="#F0FFF0" />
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
      <Chip t={t} />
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

function NvidiaCover() { COVER = true; return <Nvidia011 />; }
registerRoot(() => (
  <>
    <Composition id="nvidia" component={Nvidia011} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />
    <Composition id="cover" component={NvidiaCover} width={W} height={H} fps={FPS} durationInFrames={1} />
  </>
));
