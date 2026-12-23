/** shared by the three episode 1s in raea: time, camera, captions, small 3D helpers */
import { AbsoluteFill, staticFile, useCurrentFrame } from "raea";
import { Bloom, Entity, Environment, Grade, Shadows, ToneMapping } from "raea/3d";
import { Mesh3d, Cuboid, Plane3d } from "raea/mesh";
import { StandardMaterial } from "raea/pbr";
import { Quat, Transform } from "raea/transform";
import { Camera3d } from "raea/camera";
import { LinearRgba, Srgba } from "raea/color";

export const FPS = 30, W = 1080, H = 1920;
export type V3 = [number, number, number];
export type Word = { w: string; start: number; end: number };
export type Timings = { duration: number; beats: { id: string; start: number; end: number; words: Word[] }[] };
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const lin = (x: number) => x, inn = (x: number) => x * x * x, out = (x: number) => 1 - (1 - x) ** 3, io = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const back = (x: number) => 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2;
/** a fall that bounces twice on landing */
export const drop = (x: number) => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + 0.75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + 0.9375 : n * (x -= 2.625 / d) * x + 0.984375; };
export const prog = (t: number, a: number, d = 0.4, e: (x: number) => number = out) => e(clamp((t - a) / d));
export const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}%-]/gu, "");
export const cues = (T: Timings) => {
  const beat = (id: string) => { const b = T.beats.find((x) => x.id === id); if (!b) throw new Error("no beat " + id); return b; };
  return { beat, at: (id: string, w: string, n = 1) => { const m = beat(id).words.filter((x) => norm(x.w) === norm(w)); if (!m[n - 1]) throw new Error(`no word "${w}" #${n} in ${id}`); return m[n - 1].start; } };
};
export const useT = () => useCurrentFrame() / FPS;
export const glow = (c: string, k: number) => LinearRgba.from(Srgba.hex(c)).mul(k);
export const hexMix = (a: string, b: string, k: number) => "#" + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
export const tf = (p: V3, r: V3 = [0, 0, 0], s: number | V3 = 1) => { const k = (typeof s === "number" ? [s, s, s] : s).map((v) => Math.max(0.0001, v)) as V3; return Transform.fromXyz(...p).withRotation(Quat.fromEuler("XYZ", ...r)).withScale(k); };

export type Cam = { pos: V3; look: V3; fov: number };
/** camera from a target, yaw and pitch in degrees, distance */
export const orbit = (look: V3, yaw: number, pitch: number, dist: number, fov = 32): Cam => { const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180; return { look, fov, pos: [look[0] + dist * Math.sin(y) * Math.cos(p), look[1] + dist * Math.sin(p), look[2] + dist * Math.cos(y) * Math.cos(p)] }; };
export const camMix = (a: Cam, b: Cam, k: number): Cam => ({ pos: mix3(a.pos, b.pos, k), look: mix3(a.look, b.look, k), fov: mix(a.fov, b.fov, k) });
export function project(cam: Cam, p: V3): [number, number] {
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = nrm(sub(cam.look, cam.pos)), r = nrm(crs(f, [0, 1, 0])), u = crs(r, f), v = sub(p, cam.pos), z = dot(v, f), k = Math.tan((cam.fov * Math.PI) / 360);
  return [(dot(v, r) / (z * k * (W / H)) * 0.5 + 0.5) * W, (0.5 - (dot(v, u) / (z * k)) * 0.5) * H];
}
export const Lens = ({ cam, exposure = 0, bloom = 0.35, env = 0.6, sat = 1.08, vig = 0.28, dist = 40, first = 14 }: { cam: Cam; exposure?: number; bloom?: number; env?: number; sat?: number; vig?: number; dist?: number; first?: number }) => <>
  <Camera3d transform={Transform.fromXyz(...cam.pos).lookingAt(cam.look)} projection={{ Perspective: { fov: (cam.fov * Math.PI) / 180 } }} />
  <ToneMapping mode="tony" exposure={exposure} /><Bloom intensity={bloom} threshold={1} /><Environment src={staticFile("studio.png")} intensity={env} />
  <Shadows distance={dist} firstCascade={first} /><Grade saturation={sat} vignette={vig} /></>;

/** a box with a picture on its front face (+z) */
export const Plate = ({ name, tex, size, t: tr, c = "#222222", glowK = 0, rough = 0.45, coat = 0 }: { name: string; tex: string; size: V3; t: Transform; c?: string; glowK?: number; rough?: number; coat?: number }) => <Entity transform={tr}>
  <Mesh3d name={name}><Cuboid half_size={[size[0] / 2, size[1] / 2, size[2] / 2]} /><StandardMaterial base_color={c} perceptual_roughness={0.5} /></Mesh3d>
  <Mesh3d name={name + "-face"} transform={Transform.fromXyz(0, 0, size[2] / 2 + 0.004)}><Plane3d normal={[0, 0, 1]} half_size={[size[0] / 2, size[1] / 2]} /><StandardMaterial base_color="#ffffff" base_color_texture={staticFile(tex + ".png")} perceptual_roughness={rough} clearcoat={coat} emissive={glow("#ffffff", glowK)} /></Mesh3d></Entity>;

export const Fonts = () => <style>{`
@font-face{font-family:"Bric";src:url("${staticFile("fonts/BricolageGrotesque-latin.ttf")}");font-weight:200 800}
@font-face{font-family:"Instr";src:url("${staticFile("fonts/InstrumentSerif-Italic-latin.ttf")}")}
@font-face{font-family:"Mono";src:url("${staticFile("fonts/JetBrainsMono-latin.ttf")}");font-weight:100 800}
@font-face{font-family:"Hand";src:url("${staticFile("fonts/Caveat-latin-700.ttf")}");font-weight:700}
@font-face{font-family:"Mont";src:url("${staticFile("fonts/Montserrat-VF.ttf")}");font-weight:100 900}`}</style>;
export const Box = ({ x = 64, y, children, style }: { x?: number; y: number; children: any; style?: any }) => <div style={{ position: "absolute", left: x, top: y, whiteSpace: "nowrap", ...style }}>{children}</div>;

const LINES = new Map<Timings, Word[][]>();
const linesOf = (T: Timings, max: number) => { const hit = LINES.get(T); if (hit) return hit; const L: Word[][] = []; for (const b of T.beats) { let c: Word[] = [], n = 0; for (const w of b.words) { if (n + w.w.length > max && c.length) { L.push(c); c = []; n = 0; } c.push(w); n += w.w.length + 1; if (/[.?!:,]$/.test(w.w) && w.w !== "No." && (n > 12 || /[.?!:]$/.test(w.w))) { L.push(c); c = []; n = 0; } } if (c.length) L.push(c); }
  const len = (x: Word[]) => x.reduce((n, w) => n + w.w.length + 1, 0); for (let i = L.length - 1; i > 0; i--) { const p = L[i - 1]; if (L[i].length === 1 && !/[.?!:]$/.test(p[p.length - 1].w) && len(p) + len(L[i]) < max * 1.75) { L[i - 1] = [...p, ...L[i]]; L.splice(i, 1); } } LINES.set(T, L); return L; };
/** captions: short phrases, the spoken word highlighted; two rows when a phrase is long */
export function Captions({ T, t, y = 1225, max = 24, row = 24, style, hot }: { T: Timings; t: number; y?: number; max?: number; row?: number; style: any; hot: any }) {
  const lines = linesOf(T, max), i = lines.findIndex((_, k) => t < (lines[k + 1]?.[0].start ?? 1e9) - 0.04); if (i < 0) return null;
  const l = lines[i]; if (t < l[0].start - 0.06 || t > l[l.length - 1].end + 0.55) return null;
  const tot = l.reduce((n, w) => n + w.w.length + 1, 0), rows: number[][] = [[]]; let n = 0; l.forEach((w, k) => { if (tot > row && n + w.w.length / 2 > tot / 2 && rows.length < 2 && rows[0].length) rows.push([]); rows[rows.length - 1].push(k); n += w.w.length + 1; });
  return <div style={{ position: "absolute", left: 64, width: 866, top: y, display: "flex", justifyContent: "center" }}><div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...style }}>
    {rows.map((r, j) => <div key={j} style={{ display: "flex", columnGap: 16 }}>{r.map((k) => <span key={k} style={{ whiteSpace: "nowrap", ...(t >= l[k].start - 0.03 && (k === l.length - 1 || t < l[k + 1].start - 0.03) ? hot : {}) }}>{l[k].w}</span>)}</div>)}</div></div>;
}
export const Fill = AbsoluteFill;
