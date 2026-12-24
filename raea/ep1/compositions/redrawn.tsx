/** REDRAWN EP 1 "She never moved", 3D edition. A relief map whose Alsace tiles flip country as a lit border wall sweeps
 *  over them, and the timber wall of her square where one street sign after another is torn down. Voice, facts: ep1/. */
import { Composition, registerRoot } from "raea";
import { Entity, Instances, Text3D, crossSection, manifold, type Solid } from "raea/3d";
import { Cuboid, Mesh3d, Sphere, Torus } from "raea/mesh";
import { ExtendedMaterial, ProceduralExtension, StandardMaterial } from "raea/pbr";
import { AmbientLight, DirectionalLight, PointLight, SpotLight } from "raea/light";
import { Transform } from "raea/transform";
import timings from "./redrawn.timings.json";
import M from "./map.json";
import { Box, Cam, Captions, FPS, Fill, Fonts, H, Lens, Plate, Timings, V3, W, back, camMix, clamp, cues, drop, fmt, glow, hash, hexMix, inn, io, mix, orbit, out, prog, project, tf, useT } from "./kit";

const T = timings as Timings, { at, beat } = cues(T);
const C = { fr: "#1F5FD0", de: "#F0A21C", ns: "#8E1F18", land: "#D9CBAA", ink: "#14171F", cream: "#F6EEDB", red: "#D8342B" };
type P2 = [number, number];
const X = (p: P2): P2 => [(p[0] - 560) / 50, (p[1] - 800) / 50];
const E = (M.east as P2[]).map(X), Wt = (M.west as P2[]).map(X), HOME: P2 = [X(M.home as P2)[0] - 0.42, X(M.home as P2)[1]];
// ── border: 0 = the Rhine line of today, 1 = the 1871 line on the Vosges
// the hook swings start before frame 0, so the very first frame is already moving; ep1/tools/audio.py has the same times
const MOVES: [number, number, number][] = [[-0.12, 0.5, 1], [0.95, 0.45, 0], [1.8, 0.42, 1], [2.65, 0.42, 0],
  [at("b1871", "Germany"), 1.25, 1], [at("b1918", "Germany"), 1.3, 0], [at("b1940", "Nazi") + 0.1, 1.2, 1], [at("b1944", "Strasbourg"), 1.1, 0]];
const border = (t: number) => { let v = 0; for (const [a, d, k] of MOVES) if (t >= a) v = mix(v, k, io(clamp((t - a) / d))); return v; };
const lineAt = (k: number, i: number): P2 => { const j = clamp(k * 1.25 - 0.25 * (0.5 + 0.5 * Math.sin(i / 21))); return [mix(E[i][0], Wt[i][0], j), mix(E[i][1], Wt[i][1], j)]; };
// ── land: countries as slabs, the disputed region as ~300 loose tiles
const area = (r: P2[]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const rings = (d: string) => d.split("M").filter(Boolean).map((s) => s.replace("Z", "").split("L").map((q) => { const [x, y] = q.split(",").map(Number), p = X([x, y]); return [p[0], -p[1]] as P2; })).filter((r) => r.length > 3).map((r) => (area(r) < 0 ? r.reverse() : r));
const WIN = crossSection.rect(56, 60).move(4, 4), REG = crossSection.of(rings(M.region)), LAND = 0.5;
const slab = (n: string) => { let c = crossSection.of(rings((M.countries as any)[n])).simplify(0.02).intersect(WIN); if (n === "France") c = c.minus(REG); return c.offset(-0.025, { join: "miter" }).extrude(LAND).rotate(-90, 0, 0); };
const LANDS: [string, Solid][] = ["France", "Germany", "Luxembourg", "Belgium", "Switzerland", "Austria", "Italy", "Netherlands", "Czechia"].map((n) => [n, slab(n)]);
const S = 0.42;
type Tile = { c: P2; shape: Solid; k: number; i: number };
const TILES: Tile[] = []; for (let gx = -8; gx < 4; gx += S) for (let gz = -7; gz < 9; gz += S) { const cell = REG.intersect(crossSection.rect(S - 0.035, S - 0.035).move(gx, -gz)); if (cell.area < 0.012) continue;
  let best = 1e9, k0 = 0; for (let k = 0; k <= 40; k++) for (let i = 0; i < 260; i += 3) { const q = lineAt(k / 40, i), d = (q[0] - gx) ** 2 + (q[1] - gz) ** 2; if (d < best) { best = d; k0 = k / 40; } }
  TILES.push({ c: [gx, gz], shape: cell.move(-gx, gz).extrude(LAND + 0.06).rotate(-90, 0, 0), k: clamp(k0, 0.05, 0.95), i: TILES.length }); }
const PAWN = manifold.cone(0.5, 0.2, 0.9).move(0, 0, 0.45).union(manifold.sphere(0.3).move(0, 0, 1.08)).rotate(-90, 0, 0), HELM = manifold.sphere(0.37).trim(0, 0, 1, 0).union(manifold.cylinder(0.43, 0.07)).rotate(-90, 0, 0);
const ROOF = manifold.hull([[-0.62, 0, -0.55], [0.62, 0, -0.55], [-0.62, 0, 0.55], [0.62, 0, 0.55], [0, 0.62, -0.55], [0, 0.62, 0.55]]);

const Lamp = ({ x, y, z, k, c = "#FFC878" }: any) => <PointLight transform={Transform.fromXyz(x, y, z)} intensity={k} color={c} range={14} />;
/** her house: the only thing on the map that never moves */
const House = ({ t, s = 1 }: { t: number; s?: number }) => { const u = (t * 0.8) % 1; return <Entity transform={tf([HOME[0], LAND + 0.06, HOME[1]], [0, 0.35, 0], s)}>
  <Mesh3d name="h-body" transform={tf([0, 0.36, 0])}><Cuboid half_size={[0.5, 0.36, 0.45]} /><StandardMaterial base_color={C.cream} perceptual_roughness={0.8} /></Mesh3d>
  <Mesh3d name="h-roof" transform={tf([0, 0.7, 0])} shape={ROOF}><StandardMaterial base_color={C.red} perceptual_roughness={0.6} /></Mesh3d>
  <Mesh3d name="h-chim" transform={tf([0.3, 1.18, -0.2])}><Cuboid half_size={[0.08, 0.22, 0.08]} /><StandardMaterial base_color="#7a4a3a" /></Mesh3d>
  <Mesh3d name="h-door" transform={tf([0, 0.24, 0.46])}><Cuboid half_size={[0.11, 0.24, 0.015]} /><StandardMaterial base_color="#5b2f1a" /></Mesh3d>
  {[-0.3, 0.3].map((x) => <Mesh3d key={x} name={"h-w" + x} transform={tf([x, 0.42, 0.46])}><Cuboid half_size={[0.09, 0.11, 0.015]} /><StandardMaterial base_color="#FFD988" emissive={glow("#FFC35A", 5)} /></Mesh3d>)}
  <Mesh3d name="h-ring" transform={tf([0, 0.05, 0], [Math.PI / 2, 0, 0], [0.7 + u * 1.3, 0.7 + u * 1.3, 0.6])}><Torus major_radius={1} minor_radius={0.045} /><StandardMaterial base_color="#ffffff" emissive={glow("#FFF1C8", 3 * (1 - u))} /></Mesh3d></Entity>; };

const SEG = 86;
const MapSet = ({ t, k = border(t), de = C.de, night = 0, house = 0.85, crowd, occupied }: { t: number; k?: number; de?: string; night?: number; house?: number; crowd?: { a: number; n: number; dir: 1 | -1; c: string }; occupied?: boolean }) => {
  const pts = Array.from({ length: SEG + 1 }, (_, i) => lineAt(k, Math.round((i * 259) / SEG)));
  const speed = MOVES.some(([a, d]) => t > a && t < a + d) ? 1 : 0;
  return <>
    <AmbientLight brightness={mix(120, 55, night)} color={night ? "#8FA3D8" : "#DCE6FF"} />
    <DirectionalLight transform={Transform.fromXyz(-9, 11, 5).lookingAt([0, 0, 0])} illuminance={mix(9200, 3800, night)} color={night ? "#FFB79A" : "#FFF0D8"} shadow_maps_enabled soft_shadow_size={3} />
    <Mesh3d name="sea" transform={tf([0, -0.3, 0])}><Cuboid half_size={[60, 0.1, 60]} /><StandardMaterial base_color="#16242E" perceptual_roughness={0.25} metallic={0.3} /></Mesh3d>
    {LANDS.map(([n, s]) => <Mesh3d key={n} name={"land-" + n + (n === "Germany" ? de : "")} shape={s}><ExtendedMaterial base={<StandardMaterial />} extension={<ProceduralExtension pattern="plaster" colors={(() => { const c = n === "France" ? C.fr : n === "Germany" ? de : C.land; return [c, hexMix(c, "#000000", 0.14)] as [string, string]; })()} scale={0.5} bump={0.35} />} /></Mesh3d>)}
    {TILES.map((q) => { const e = clamp((k - q.k) * 14 + 0.5), up = Math.sin(e * Math.PI), kk = e; return <Mesh3d key={q.i} name={"tile" + q.i} shape={q.shape} transform={tf([q.c[0], up * 0.75, q.c[1]], [up * 0.7 * (hash(q.i) - 0.5), 0, up * 0.9])}><StandardMaterial base_color={hexMix(hexMix(C.fr, "#ffffff", 0.1 + 0.08 * hash(q.i, 2)), hexMix(de, "#ffffff", 0.06 + 0.12 * hash(q.i, 2)), kk)} perceptual_roughness={0.5} /></Mesh3d>; })}
    {pts.slice(1).map((p, i) => { const q = pts[i], dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz); return <Mesh3d key={i} name={"wall" + i} transform={tf([(p[0] + q[0]) / 2, LAND + 0.24, (p[1] + q[1]) / 2], [0, -Math.atan2(dz, dx), 0], [l + 0.09, 1, 1])}><Cuboid half_size={[0.5, 0.25, 0.055]} /><StandardMaterial base_color="#FFF8E6" emissive={glow("#FFEBB8", 0.7 + 2.4 * speed)} perceptual_roughness={0.4} /></Mesh3d>; })}
    {([[occupied ? "OCCUPIED" : "FRANCE", -3.1, 2.4, occupied ? 0.62 : 0.8], ["GERMANY", 3.35, 1.9, 0.8]] as [string, number, number, number][]).map(([s, x, z, z0]) => <Mesh3d key={s} name={"lab-" + s} transform={tf([x, LAND + 0.06, z], [-Math.PI / 2, 0, Math.PI / 2])}><Text3D size={z0} depth={0.16}>{s}</Text3D><StandardMaterial base_color={C.cream} perceptual_roughness={0.6} /></Mesh3d>)}
    {house ? <House t={t} s={house} /> : null}
    {crowd ? <Instances name={"crowd" + crowd.dir} at={Array.from({ length: crowd.n }, (_, i) => { const d = hash(i, 1) * 2.4, p = clamp((t - crowd.a - d) / 2.1), x0 = crowd.dir < 0 ? 0.4 - hash(i, 2) * 2 : -0.6 + hash(i, 2) * 2, z0 = -2.6 + hash(i, 3) * 7.2, s = 0.27 * clamp(Math.min(p * 8, (1 - p) * 6), 0.0005, 1); return { position: [x0 + crowd.dir * 7.4 * io(p), LAND + 0.07 + Math.abs(Math.sin(p * 26 + i)) * 0.12, z0] as V3, scale: s }; })} shape={PAWN}><StandardMaterial base_color={crowd.c} perceptual_roughness={0.6} /></Instances> : null}
  </>; };

// ── the wall of her square
const wood = <ExtendedMaterial base={<StandardMaterial />} extension={<ProceduralExtension pattern="wood" colors={["#4A2C19", "#2E1A0F"]} scale={0.12} bump={0.8} dirt={0.3} />} />;
const BEAMS: [number, number, number, number, number][] = [[0, 3.55, 14, 0.42, 0], [0, -1.75, 14, 0.42, 0], [0, 7.6, 14, 0.42, 0], [-2.75, 0.9, 0.36, 5.2, 0], [2.75, 0.9, 0.36, 5.2, 0], [-4.4, 0.9, 0.3, 6.2, 0.55], [4.4, 0.9, 0.3, 6.2, -0.55], [-1.45, -4.6, 0.34, 5.6, 0], [1.45, -4.6, 0.34, 5.6, 0], [-3.3, -4.6, 0.3, 6, -0.5], [3.3, -4.6, 0.3, 6, 0.5], [-1.4, 5.6, 0.32, 4.3, 0.5], [1.4, 5.6, 0.32, 4.3, -0.5]];
const WallSet = ({ t, night = 0, warm = 0, door, children }: { t: number; night?: number; warm?: number; door?: boolean; children?: any }) => <>
  <AmbientLight brightness={mix(110, 34, night)} color={night ? "#8CA0D0" : "#FFF3E0"} />
  <DirectionalLight transform={Transform.fromXyz(-7, 9, 8).lookingAt([0, 0, 0])} illuminance={mix(9000, 900, night)} color={warm ? "#FFD9A0" : night ? "#9FB4FF" : "#FFF1DC"} shadow_maps_enabled soft_shadow_size={2} />
  {night ? <SpotLight transform={Transform.fromXyz(2.6, 7, 7).lookingAt([0, 1.4, 0])} intensity={5200000} outer_angle={0.42} inner_angle={0.15} color="#FFD2B0" shadow_maps_enabled /> : null}
  <Mesh3d name="plaster" transform={tf([0, 0, -0.3])}><Cuboid half_size={[9, 13, 0.2]} /><ExtendedMaterial base={<StandardMaterial />} extension={<ProceduralExtension pattern="plaster" colors={["#E9D9B4", "#D3BE92"]} scale={0.8} bump={0.9} dirt={0.35} />} /></Mesh3d>
  {BEAMS.map(([x, y, w, h, r], i) => <Mesh3d key={i} name={"beam" + i} transform={tf([x, y, 0], [0, 0, r])}><Cuboid half_size={[w / 2, h / 2, 0.14]} />{wood}</Mesh3d>)}
  {door ? <><Mesh3d name="d-frame" transform={tf([0, -4.75, 0])}><Cuboid half_size={[1.15, 2.7, 0.12]} /><StandardMaterial base_color="#CDBB93" perceptual_roughness={0.8} /></Mesh3d><Mesh3d name="d-leaf" transform={tf([0, -4.85, 0.12])}><Cuboid half_size={[0.92, 2.45, 0.06]} /><StandardMaterial base_color="#B3261E" perceptual_roughness={0.35} clearcoat={0.6} /></Mesh3d>
    {[[-0.42, -3.9], [0.42, -3.9], [-0.42, -5.9], [0.42, -5.9]].map(([x, y], i) => <Mesh3d key={i} name={"d-pan" + i} transform={tf([x, y, 0.19])}><Cuboid half_size={[0.31, 0.75, 0.025]} /><StandardMaterial base_color={i < 2 ? "#FFD27A" : "#8E1B15"} emissive={glow("#FFB648", i < 2 ? 1.4 : 0)} /></Mesh3d>)}
    <Mesh3d name="d-knob" transform={tf([0.72, -4.95, 0.27])}><Sphere radius={0.09} /><StandardMaterial base_color="#E9B949" metallic={0.9} perceptual_roughness={0.2} /></Mesh3d></> : <>
  <Mesh3d name="pane" transform={tf([0, -4.4, -0.05])}><Cuboid half_size={[0.95, 1.5, 0.04]} /><StandardMaterial base_color="#FFD27A" emissive={glow("#FFB648", night ? 2.6 : 0.7)} /></Mesh3d>
  {[[0, -4.4, 0.07, 3], [0, -4.0, 1.9, 0.07]].map(([x, y, w, h], i) => <Mesh3d key={i} name={"bar" + i} transform={tf([x, y, 0.03])}><Cuboid half_size={[w / 2, h / 2, 0.04]} /><StandardMaterial base_color="#F1E8D4" /></Mesh3d>)}
  {[-1.75, 1.75].map((x) => <Mesh3d key={x} name={"shut" + x} transform={tf([x, -4.4, 0.18], [0, x < 0 ? 0.25 : -0.25, 0])}><Cuboid half_size={[0.5, 1.55, 0.05]} /><StandardMaterial base_color="#1E5B45" perceptual_roughness={0.6} /></Mesh3d>)}
  <Mesh3d name="fbox" transform={tf([0, -6.05, 0.35])}><Cuboid half_size={[1.15, 0.2, 0.25]} />{wood}</Mesh3d>
  {Array.from({ length: 15 }, (_, i) => <Mesh3d key={i} name={"ger" + i} transform={tf([-1.05 + i * 0.15, -5.75 + 0.14 * hash(i), 0.35 + 0.2 * (hash(i, 2) - 0.5) + 0.02 * Math.sin(t * 2 + i)])}><Sphere radius={0.13} /><StandardMaterial base_color={i % 3 ? "#D5263A" : "#2F7A44"} perceptual_roughness={0.8} /></Mesh3d>)}
  </>}
  {children}</>;
const SIGNS = [["sign-fr", "1868"], ["sign-de", "1871"], ["sign-fr", "1918"], ["sign-ns", "1940"], ["sign-fr", "1944"]];
const SW = 4.35, SH = SW * 472 / 1700;
const Sign = ({ i, n, t: tr }: { i: number; n: string; t: Transform }) => <Plate name={n} tex={SIGNS[i][0]} size={[SW, SH, 0.09]} t={tr} c={i === 1 ? "#cfc8b4" : "#101420"} coat={0.8} rough={0.3} />;
/** the old sign is knocked off and falls towards us; the new one is slammed on */
const Swap = ({ t, i, sw }: { t: number; i: number; sw: number }) => { const f = Math.max(0, t - sw + 0.1), n = prog(t, sw, 0.22, inn); return <>
  {i > 0 && f < 1.6 ? <Sign i={i - 1} n={"old" + i} t={tf([0.5 * f, 1.62 - 6.5 * f * f, 0.12 + 1.9 * f], [1.6 * f, 0.3 * f, -1.2 * f])} /> : null}
  {t > sw ? <Sign i={i} n={"new" + i} t={tf([0, 1.62, mix(8, 0.2, n)], [mix(-0.5, 0, n), 0, mix(0.3, 0, n)])} /> : null}</>; };
const wallCam = (t: number, a: number, b: number, sw: number, side = 1): Cam => { const k = clamp((t - a) / (b - a)), hit = t > sw + 0.22 ? Math.max(0, 1 - (t - sw - 0.22) / 0.35) : 0, c = orbit([0, 0, 0], side * mix(13, 3, out(k)), mix(-7, -1, k), mix(18.2, 16.2, k), 32); c.pos[0] += Math.sin(t * 90) * 0.1 * hit; c.pos[1] += Math.cos(t * 70) * 0.1 * hit; return c; };

const Passport = ({ t, age, status, col, sAt, year, note }: any) => { const st = prog(t, sAt, 0.3, back); return <>
  <Box x={140} y={835} style={{ width: 740, height: 156, background: C.cream, borderRadius: 14, color: C.ink, display: "flex", boxShadow: "0 18px 40px rgba(0,0,0,.5)" }}>
    {[["YEAR", year], ["HER AGE", "" + age]].map(([l, v]) => <div key={l} style={{ padding: "18px 26px 0", borderRight: "3px solid #c9bfa6" }}><div style={{ fontFamily: "Mono", fontWeight: 700, fontSize: 24, color: "#6a675c" }}>{l}</div><div style={{ fontFamily: "Mont", fontWeight: 900, fontSize: 70, lineHeight: 1.15 }}>{v}</div></div>)}
    <div style={{ padding: "18px 26px 0" }}><div style={{ fontFamily: "Mono", fontWeight: 700, fontSize: 24, color: "#6a675c" }}>SHE IS</div>{st > 0 ? <div style={{ fontFamily: "Mont", fontWeight: 900, fontSize: status.length > 6 ? 50 : 62, lineHeight: 1.4, color: col, transform: `scale(${mix(1.7, 1, st)}) rotate(-3deg)`, transformOrigin: "30% 50%" }}>{status}</div> : null}</div></Box>
  {note ? <Box x={140} y={1024} style={{ fontFamily: "Mono", fontWeight: 700, fontSize: 28, color: C.cream, background: "#14171F", padding: "8px 16px", borderRadius: 8 }}>{note}</Box> : null}</>; };
const Year = ({ y, t, a, sub }: any) => <><Box y={312} style={{ background: C.ink, color: C.cream, fontFamily: "Mont", fontWeight: 900, fontSize: 132, lineHeight: 1, padding: "10px 26px 14px", borderRadius: 14, transform: `scale(${mix(1.25, 1, prog(t, a, 0.25, back))})`, transformOrigin: "0 50%" }}>{y}</Box>
  {sub ? <Box y={484} style={{ background: C.cream, color: C.ink, fontFamily: "Mono", fontWeight: 700, fontSize: 32, padding: "8px 18px", borderRadius: 8 }}>{sub}</Box> : null}</>;

const Table = ({ c = ["#3A2417", "#24150C"], z = 0 }: any) => <Mesh3d name="table" transform={tf([0, -0.1, z])}><Cuboid half_size={[30, 0.1, 30]} /><ExtendedMaterial base={<StandardMaterial />} extension={<ProceduralExtension pattern="wood" colors={c} scale={0.5} bump={0.4} />} /></Mesh3d>;
/** ID cards thrown on a clerk's desk */
const Cards = ({ t }: { t: number }) => { const dh = at("cards", "German"), h = prog(t, dh, 0.45, back); return <><AmbientLight brightness={60} color="#CFDcFF" /><SpotLight transform={Transform.fromXyz(-3, 9, 5).lookingAt([0, 0, 0])} intensity={7500000} outer_angle={0.62} inner_angle={0.2} color="#FFE2B0" shadow_maps_enabled soft_shadows_enabled /><Table />
  {["A", "B", "C", "D"].map((l, i) => { const p = prog(t, at("cards", l) - 0.12, 0.45, out); const x = -1.83 + i * 1.22, d = i === 3, flip = clamp(p * 2 - 0.4), lift = Math.sin(p * Math.PI) * 1.6; return <Entity key={l} transform={tf([mix(0, x, p) - (d ? 0.3 * h : 0), mix(0.32 - i * 0.07, 0.06, p) + lift + (d ? 1.2 * h : 0), mix(0, -0.35, p) + (d ? 0.3 * h : 0)], [-Math.PI / 2 + (d ? 0.75 * h : 0), Math.PI * (1 - flip), [0.09, -0.05, 0.06, -0.08][i] * (d ? 1 - h : 1)], (d ? 1 + 0.2 * h : 1) * mix(1.35, 1, p))}>
    <Plate name={"id" + l} tex={"card-" + l} size={[1.12, 1.68, 0.04]} c="#8d8468" t={tf([0, 0, 0.022])} /><Plate name={"bk" + l} tex="card-back" size={[1.12, 1.68, 0.04]} c="#4a566c" t={tf([0, 0, -0.022], [0, Math.PI, 0])} /></Entity>; })}</>; };
const BERET = manifold.sphere(1).scale(1.35, 1.2, 0.34).union(manifold.cylinder(0.05, 0.3).move(0, 0, 0.3), manifold.cylinder(0.82, 0.3).move(0, 0, -0.38)).rotate(-90, 0, 0);
const Cross = ({ n, t, a, p, s = 1 }: { n: string; t: number; a: number; p: V3; s?: number }) => <>{[0.62, -0.62].map((r, i) => { const k = prog(t, a + i * 0.12, 0.16, inn); return k > 0 ? <Mesh3d key={i} name={n + i} transform={tf([p[0], p[1], p[2] + mix(5, 0, k) + i * 0.13], [0, 0, r], s)}><Cuboid half_size={[2.1, 0.15, 0.06]} /><StandardMaterial base_color={C.red} emissive={glow("#FF2A1E", 0.6)} perceptual_roughness={0.35} /></Mesh3d> : null; })}</>;
const Bans = ({ t }: { t: number }) => { const a = at("b1940", "banned"), b = at("b1940", "beret"), pb = prog(t, b - 0.7, 0.35, back); return <WallSet t={t} night={1}>
  <Plate name="bonjour" tex="bonjour" size={[3.2, 1.47, 0.12]} c={C.cream} t={tf([-0.25, 2.5, 0.75], [0, 0.12, 0.05 * Math.sin(t * 2)])} /><Mesh3d name="tail" transform={tf([-1.35, 1.75, 0.72], [0, 0, 0.6])}><Cuboid half_size={[0.28, 0.28, 0.05]} /><StandardMaterial base_color={C.cream} /></Mesh3d>
  <Cross n="x1" t={t} a={a} p={[-0.25, 2.5, 1.05]} s={0.85} />
  {pb > 0 ? <Mesh3d name="beret" shape={BERET} transform={tf([0.35, -0.25, 1], [0.5, t * 0.9, 0.16], 0.92 * pb)}><ExtendedMaterial base={<StandardMaterial />} extension={<ProceduralExtension pattern="fabric" colors={["#1E3A78", "#142A5A"]} />} /></Mesh3d> : null}
  <Cross n="x2" t={t} a={b + 0.1} p={[0.35, -0.15, 2.3]} s={0.75} /></WallSet>; };
/** 130 figures, one per 1,000 men: blue civilians turned into a grey column that marches off */
const Sons = ({ t }: { t: number }) => { const n0 = at("sons", "130,000"), f = at("sons", "forced"); const men = Array.from({ length: 130 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10), p = prog(t, n0 + i * 0.008, 0.25, back), g = prog(t, f + r * 0.05 + hash(i) * 0.25, 0.35), mv = Math.max(0, t - f - 0.5); return { p, g, pos: [-2.25 + c * 0.5 + mv * 0.4, Math.abs(Math.sin(mv * 7 + (c % 2) * 0)) * 0.08 * (mv > 0 ? 1 : 0), -3.1 + r * 0.42] as V3 }; });
  return <><AmbientLight brightness={46} color="#A9BBE6" /><DirectionalLight transform={Transform.fromXyz(-8, 6, -3).lookingAt([0, 0, 0])} illuminance={6500} color="#FFD6B0" shadow_maps_enabled soft_shadow_size={2} /><Mesh3d name="ground" transform={tf([0, -0.1, 0])}><Cuboid half_size={[40, 0.1, 40]} /><ExtendedMaterial base={<StandardMaterial />} extension={<ProceduralExtension pattern="stone" colors={["#4A4C52", "#33353B"]} scale={0.5} />} /></Mesh3d>
    {t > n0 - 0.05 ? <><Instances name="men" shape={PAWN} at={men.map((m) => ({ position: m.pos, scale: Math.max(0.0005, 0.36 * m.p), color: hexMix("#3F7BE8", "#AEB6A6", m.g) }))}><StandardMaterial base_color="#ffffff" perceptual_roughness={0.6} /></Instances>
      <Instances name="helmets" shape={HELM} at={men.map((m) => ({ position: [m.pos[0], m.pos[1] + 0.43 + (1 - m.g) * 1.6, m.pos[2]] as V3, scale: Math.max(0.0005, 0.36 * clamp(m.g * 4)) }))}><StandardMaterial base_color="#6C7566" perceptual_roughness={0.4} metallic={0.4} /></Instances></> : null}{t < n0 + 0.5 ? (() => { const p = prog(t, beat("sons").start - 0.1, 0.35, inn), q = prog(t, n0 - 0.25, 0.5, inn); return <Plate name="order" tex="order" size={[3.1, 4.13, 0.05]} c="#b9ad8c" t={tf([mix(0, -7, q), mix(7, 0.05, p) + q * 2, mix(3, 0, p)], [-Math.PI / 2, 0, mix(0.8, -0.05, p) + q], 1)} />; })() : null}</>; };
/** all five signs up the wall, then down to the one door */
const DOOR: V3 = [0, -8.2, 0];
const LoopSet = ({ t, a }: { t: number; a: number }) => <WallSet t={t} warm={1} door>{SIGNS.map((_, i) => { const n = prog(t, a + i * 0.13, 0.2, inn); return n > 0 ? <Sign key={i} i={i} n={"s" + i} t={tf([0.45, 2.95 - i * 0.8, mix(6, 0.2, n)], [0, 0, 0], 0.6)} /> : null; })}</WallSet>;

function Redrawn({ cover }: { cover?: boolean }) {
  const t0 = useT(), end = at("loop", "time,"), t = cover ? 1 : t0 > end - 0.05 ? 0 : t0;
  const s1868 = beat("b1868").start - 0.15, s1871 = beat("b1871").start - 0.1, w1871 = at("b1871", "New") - 0.1, sOpt = beat("option").start - 0.1, s1918 = beat("b1918").start - 0.1, w1918 = at("b1918", "old") - 0.25, sCards = beat("cards").start - 0.1, wOut = at("cards", "More") - 0.15,
    s1940 = beat("b1940").start - 0.1, wBan = at("b1940", "Speaking") - 0.1, wSq = at("b1940", "And") - 0.1, sSons = beat("sons").start - 0.1, s1944 = beat("b1944").start - 0.1, w1944 = at("b1944", "first") - 0.25, sLoop = beat("loop").start - 0.1;
  const HERO = orbit([0.1, 0, 1.0], -12, 50, 29, 32), mv = (a: number, d: number, A: Cam, B: Cam) => camMix(A, B, io(clamp((t - a) / d)));
  let cam: Cam = HERO, set: any, ui: any = null, L: any = {};
  const wall = (a: number, b: number, i: number, sw: number, p: any, night = 0, side = 1) => { cam = wallCam(t, a, b, sw, side); set = <WallSet t={t} night={night}><Swap t={t} i={i} sw={sw} /></WallSet>; ui = <Passport t={t} {...p} />; L = night ? { env: 0.2, exposure: 0.2 } : { env: 0.35 }; };
  if (cover) { cam = orbit([0.35, 0, -1.3], -12, 44, 21, 32); set = <MapSet t={0.95} k={0.5} house={1.2} />; }
  else if (t < s1868) { cam = camMix(HERO, orbit([0.1, 0, 1.0], 6, 45, 26, 32), out(clamp(t / 3.6))); set = <MapSet t={t} house={1.05} />; const n = MOVES.slice(0, 4).filter(([a, d]) => t >= a + d * 0.5).length;
    ui = <><Box y={300} style={{ fontFamily: "Mont", fontWeight: 900, fontSize: 104, lineHeight: 0.98, color: C.cream, letterSpacing: -2, textShadow: "0 5px 0 #14171F, 0 0 26px #14171F" }}>SHE NEVER<br />MOVED.</Box><Box y={1085} style={{ fontFamily: "Mont", fontWeight: 900, fontSize: 58, color: C.ink, background: C.cream, padding: "8px 24px", borderRadius: 12 }}>{"THE BORDER DID × " + (n || 4)}</Box></>; }
  else if (t < s1871) wall(s1868, s1871, 0, s1868 + 0.1, { year: "1868", age: 0, status: "FRENCH", col: C.fr, sAt: at("b1868", "French."), note: "SHE IS IMAGINED. THE DATES ARE REAL." });
  else if (t < w1871) { cam = mv(s1871, 4.6, orbit([0, 0, 1.2], 24, 46, 25), orbit([-0.4, 0, 1], -6, 40, 17)); set = <MapSet t={t} />; ui = <Year y="1871" t={t} a={s1871} sub="TREATY OF FRANKFURT" />; }
  else if (t < sOpt) wall(w1871, sOpt, 1, at("b1871", "Broglieplatz.") - 0.1, { year: "1871", age: 3, status: "GERMAN", col: "#B87A10", sAt: at("b1871", "German.") }, 0, -1);
  else if (t < s1918) { cam = mv(sOpt, 7.5, orbit([-1.2, 0, 1.4], 30, 34, 17), orbit([-1.6, 0, 1.4], -4, 42, 19)); set = <MapSet t={t} crowd={{ a: at("option", "packing"), n: 90, dir: -1, c: C.cream }} />; ui = <Year y="1872" t={t} a={sOpt} sub="STAY FRENCH = LEAVE BY 1 OCTOBER" />; }
  else if (t < w1918) { cam = mv(s1918, 4, orbit([-0.4, 0, 1], -22, 36, 17), orbit([0, 0, 1.2], 6, 46, 23)); set = <MapSet t={t} />; ui = <Year y="1918" t={t} a={s1918} />; }
  else if (t < sCards) wall(w1918, sCards, 2, at("b1918", "sign"), { year: "1918", age: 50, status: "FRENCH", col: C.fr, sAt: at("b1918", "French") });
  else if (t < wOut) { cam = mv(sCards, 8, orbit([0, 0, 0.7], 9, 64, 17), orbit([0, 0.2, 0.7], -6, 54, 16.5)); set = <Cards t={t} />; L = { env: 0.3 }; ui = <><Box y={318} style={{ fontFamily: "Mont", fontWeight: 900, fontSize: 74, lineHeight: 1.04, color: C.cream }}>WHO WERE YOUR<br />GRANDPARENTS?</Box><Box y={1030} style={{ fontFamily: "Mono", fontWeight: 700, fontSize: 30, color: C.cream, lineHeight: 1.4, background: C.ink, padding: "10px 20px", borderRadius: 10 }}>FROM DECEMBER 1918<br />A = ROOTS IN FRANCE BEFORE 1871<br />D = GERMAN FAMILY</Box></>; }
  else if (t < s1940) { cam = mv(wOut, 5, orbit([1, 0, 1.4], -30, 34, 17), orbit([1.4, 0, 1.4], 2, 42, 19)); set = <MapSet t={t} crowd={{ a: wOut + 0.1, n: 110, dir: 1, c: "#FFE1A0" }} />; ui = <Year y={fmt(100000 * prog(t, at("cards", "100,000"), 0.6)) + "+"} t={t} a={wOut} sub="GERMANS EXPELLED, 1918–21" />; }
  else if (t < wBan) { cam = mv(s1940, 4, orbit([0, 0, 1.2], 22, 48, 25), orbit([-0.4, 0, 1], -8, 36, 17)); set = <MapSet t={t} de={C.ns} night={1} occupied />; L = { env: 0.35, exposure: 0.3 }; ui = <Year y="1940" t={t} a={s1940} sub="ANNEXED IN PRACTICE, NO TREATY" />; }
  else if (t < wSq) { cam = mv(wBan, 5, orbit([0, 0.4, 0], 14, -4, 17.5), orbit([0, 0.4, 0], -8, 0, 15.5)); set = <Bans t={t} />; L = { env: 0.25, exposure: 0.3 }; }
  else if (t < sSons) wall(wSq, sSons, 3, at("b1940", "Adolf-Hitler-Platz.") - 0.12, { year: "1940", age: 72, status: "“GERMAN”", col: C.ns, sAt: at("b1940", "square?") + 0.1 }, 1, -1);
  else if (t < s1944) { const n0 = at("sons", "130,000"); cam = mv(sSons, 6.4, orbit([0, 0, 0.5], -14, 46, 19), orbit([0.2, 0, 0.6], 8, 36, 18)); set = <Sons t={t} />; L = { env: 0.25 }; ui = <><Box y={302} style={{ fontFamily: "Mont", fontWeight: 900, fontSize: t < n0 ? 112 : 150, color: C.cream, lineHeight: 1, textShadow: "0 4px 0 #14171F" }}>{t < n0 ? "AUGUST 1942" : fmt(130000 * prog(t, n0, 1.1))}</Box><Box y={456} style={{ fontFamily: "Mono", fontWeight: 700, fontSize: 32, color: C.ink, background: C.cream, padding: "6px 16px", borderRadius: 8 }}>{t < n0 ? "FORCED CONSCRIPTION ORDER" : "EACH FIGURE = 1,000 MEN"}</Box></>; }
  else if (t < w1944) { cam = mv(s1944, 4, orbit([-0.4, 0, 1], 18, 34, 17), orbit([0, 0, 1.2], -8, 46, 23)); const d = prog(t, at("b1944", "Strasbourg"), 1.1, io); set = <MapSet t={t} de={C.ns} night={1 - d} />; L = { env: mix(0.35, 0.6, d) }; ui = <Year y="1944" t={t} a={s1944} sub="23 NOVEMBER" />; }
  else if (t < sLoop) wall(w1944, sLoop, 4, at("b1944", "sign"), { year: "1944", age: 76, status: "FRENCH", col: C.fr, sAt: at("b1944", "French,") });
  else { const k = prog(t, at("loop", "One") - 0.1, 0.7, io), z = prog(t, at("loop", "And"), end - at("loop", "And"), io); cam = z > 0.3 ? camMix(orbit([HOME[0], 0.8, HOME[1]], -30, 16, 3.4, 32), HERO, prog(z, 0.3, 0.7, io)) : camMix(orbit([0, 0.6, 0], 10, 0, 17.5), orbit([0, -4.5, 0], -8, 0, 10.5), k); set = z > 0.3 ? <MapSet t={0} house={1.05} /> : <LoopSet t={t} a={sLoop} />; L = z > 0.3 ? {} : { env: 0.35 };
    ui = k < 0.05 ? <>{SIGNS.map(([, y], i) => { const [, py] = project(cam, [0, 2.95 - i * 0.8, 0.2]); return t > sLoop + i * 0.13 + 0.15 ? <Box key={i} x={70} y={py - 36} style={{ fontFamily: "Mont", fontWeight: 900, fontSize: 60, lineHeight: 1.2, color: C.cream, textShadow: "0 0 14px #14171F, 0 4px 0 #14171F" }}>{y}</Box> : null; })}</> : null; }
  return <Fill style={{ background: "#0E141B" }}><Fonts /><Lens cam={cam} {...L} />{set}{ui}
    {cover ? <><Box x={70} y={320} style={{ fontFamily: "Mont", fontWeight: 900, fontSize: 158, lineHeight: 0.94, letterSpacing: -5, color: C.cream, textShadow: "0 8px 0 #14171F, 0 0 40px #14171F" }}>SHE<br />NEVER<br />MOVED.</Box><Box x={70} y={1130} style={{ fontFamily: "Mont", fontWeight: 900, fontSize: 84, lineHeight: 1.04, color: C.ink, background: C.cream, padding: "20px 32px", borderRadius: 18 }}>HER COUNTRY<br />CHANGED 4 TIMES</Box></> : <Captions T={T} t={t0} style={{ fontFamily: "Mont", fontWeight: 800, fontSize: 58, lineHeight: 1.18, color: "#ffffff", background: "#14171F", padding: "10px 26px 14px", borderRadius: 16 }} hot={{ color: "#FFC94D" }} />}
    <Box y={cover ? 1390 : 252} style={{ fontFamily: "Mono", fontWeight: 700, fontSize: cover ? 36 : 28, letterSpacing: 3, color: C.cream, background: C.ink, padding: "4px 14px", borderRadius: 8 }}>REDRAWN · EP 1</Box></Fill>;
}
registerRoot(() => <><Composition id="redrawn" component={Redrawn} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(T.duration * FPS)} /><Composition id="redrawn-cover" component={() => <Redrawn cover />} width={W} height={H} fps={FPS} durationInFrames={1} /></>);
