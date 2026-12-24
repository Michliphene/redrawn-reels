import React from 'react';
import {AbsoluteFill} from 'remotion';
import timings from '../public/001-kola/timings.json';
import {Captions, Timings, back, clamp, cues, fmt, hash, inn, io, mix, out, prog, useT} from './lib';
import {Shaft, ShaftState} from './Shaft';
export const T = timings as Timings;
const {at, beat} = cues(T);
const Y = '#FFD92E', INK = '#0b0908';

// ── the clock: true free fall in a vacuum, d = ½·g·t² (deep-hole changes of g are ignored: they are under 1 %)
const G = 9.80665, DEPTH = 12262, FT = 3.28084, MPH = 2.23694;
export const T0 = 3.7, FALL = Math.sqrt((2 * DEPTH) / G), HIT = T0 + FALL;
const when = (m: number) => T0 + Math.sqrt((2 * m) / G);
const real = (t: number) => Math.min(DEPTH, 0.5 * G * clamp(t - T0, 0, FALL) ** 2);
// the walls are stylised: at true scale they would be a flat blur after one second. The counter is the real one.
const S = (f: number) => (f <= 0 ? 0 : 14 * (f - (1 - Math.exp(-1.2 * f)) / 1.2) + 0.45 * f * f), V = (f: number) => (f <= 0 ? 0 : 14 * (1 - Math.exp(-1.2 * f)) + 0.9 * f);
const Z0 = -1.4, FLOOR = Z0 + S(FALL) + 0.28;

type M = {m: number; name: string; big: string; icon: string; gauge?: boolean; hold?: number};
const MS: M[] = [
  {m: 828, name: 'Tallest building', big: 'BURJ KHALIFA', icon: 'tower', gauge: true}, {m: 2209, name: 'Deepest cave', big: 'DEEPEST CAVE', icon: 'cave', gauge: true},
  {m: 3000, name: '', big: 'WATER', icon: 'water'}, {m: 4000, name: 'Deepest mine', big: 'DEEPEST MINE', icon: 'mine', gauge: true, hold: 4.4}, {m: 5998, name: '', big: 'SPEED OF SOUND', icon: 'sound', hold: 1.65},
  {m: 6700, name: 'Fossils', big: 'PLANKTON FOSSILS', icon: 'fossil', gauge: true}, {m: 8849, name: 'Everest', big: 'EVEREST, UPSIDE DOWN', icon: 'everest', gauge: true, hold: 1.8}, {m: 10935, name: 'Deepest ocean', big: 'MARIANA TRENCH', icon: 'ocean', gauge: true, hold: 2.3},
];
const Ic: React.FC<{k: string; t: number}> = ({k, t}) => { const s = {fill: 'none', stroke: Y, strokeWidth: 9, strokeLinecap: 'round', strokeLinejoin: 'round'} as const; return <svg width={280} height={280} viewBox="0 0 260 260" style={{overflow: 'visible', filter: `drop-shadow(0 0 16px ${Y}88)`}}><g {...s}>
  {k === 'tower' ? <><path d="M40 14H220M88 14V70H102V122H114V172H124V214H130V250M172 14V70H158V122H146V172H136V214H130" fill="rgba(11,9,8,.6)" /><path d="M130 14V200M109 14V70M151 14V70" strokeWidth={4} /></> : null}
  {k === 'cave' ? <path d="M10 20H250M10 20V240H250V20M40 20L56 110L72 20M88 20L106 170L124 20M150 20L162 90L174 20M190 20L208 140L226 20M60 240L74 180L88 240M150 240L166 150L182 240" fill="rgba(11,9,8,.6)" /> : null}
  {k === 'water' ? <><path d="M130 14C70 104 48 138 48 172A82 78 0 0 0 212 172C212 138 190 104 130 14Z" fill="rgba(30,110,190,.75)" stroke="#8FD0FF" /><path d="M84 176A46 44 0 0 0 118 216" stroke="#fff" /></> : null}
  {k === 'mine' ? <><path d="M54 236L186 84" strokeWidth={16} /><path d="M92 50Q190 28 232 128Q196 88 168 82Q140 70 92 50Z" fill="rgba(255,217,46,.35)" /></> : null}
  {k === 'sound' ? [0, 1, 2, 3].map((i) => { const r = ((t * 1.6 + i / 4) % 1); return <path key={i} opacity={1 - r} d={`M${130 - 20 - r * 105} ${230 - r * 190}Q130 ${250 - r * 150} ${150 + r * 105} ${230 - r * 190}`} strokeWidth={10} />; }) : null}
  {k === 'sound' ? <path d="M130 70V226M96 190L130 228L164 190" strokeWidth={12} stroke="#fff" /> : null}
  {k === 'fossil' ? <><circle cx={130} cy={130} r={108} fill="rgba(11,9,8,.6)" /><circle cx={104} cy={112} r={42} /><circle cx={104} cy={112} r={20} strokeWidth={5} />{Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6; return <path key={i} strokeWidth={5} d={`M${104 + 42 * Math.cos(a)} ${112 + 42 * Math.sin(a)}L${104 + 54 * Math.cos(a)} ${112 + 54 * Math.sin(a)}`} />; })}<ellipse cx={172} cy={170} rx={34} ry={20} transform="rotate(-35 172 170)" /><path d="M158 180L186 160" strokeWidth={5} /><circle cx={182} cy={92} r={13} /><circle cx={98} cy={192} r={10} /></> : null}
  {k === 'everest' ? <><path d="M10 24H250M22 24L66 96L88 82L134 240L170 128L190 142L240 24" fill="rgba(11,9,8,.6)" /><path d="M108 158L124 174L138 156L156 172L134 240Z" fill="#fff" stroke="#fff" strokeWidth={5} /></> : null}
  {k === 'hot' ? <path d="M130 14C150 70 206 96 200 164A70 70 0 0 1 60 164C60 130 84 118 92 84C108 96 112 108 112 122C132 96 136 56 130 14Z" fill="rgba(255,90,20,.75)" stroke="#FF9A4D" /> : null}{k === 'ocean' ? <><path d="M10 40Q40 16 70 40T130 40T190 40T250 40" stroke="#8FD0FF" /><path d="M10 100L70 122L104 236H150L184 122L250 96" fill="rgba(11,9,8,.6)" /><path d="M112 168A18 13 0 1 1 146 168A18 13 0 1 1 112 168M146 168L160 158V178Z" strokeWidth={6} stroke="#fff" /></> : null}</g></svg>; };

const Txt: React.FC<{x?: number; y: number; s: number; c?: string; children: React.ReactNode; f?: string; o?: number; st?: number; style?: React.CSSProperties}> = ({x = 64, y, s, c = '#fff', children, f = 'Bric', o = 1, st = 12, style}) => <div style={{position: 'absolute', left: x, top: y, fontFamily: f, fontWeight: 800, fontStretch: '75%', fontSize: s, lineHeight: 0.92, letterSpacing: f === 'Mono' ? 0 : -s * 0.015, color: c, opacity: o, whiteSpace: 'nowrap', WebkitTextStroke: `${st}px rgba(11,9,8,.9)`, paintOrder: 'stroke fill', ...style} as any}>{children}</div>;

const GY = 520, GH = 560, gy = (m: number) => GY + (GH * m) / DEPTH;
/** true-scale depth gauge: everything passed so far stays on it, what is still to come is a question mark */
const Gauge: React.FC<{t: number}> = ({t}) => { const d = real(t), o = prog(t, T0 + 0.4, 0.5) * (1 - prog(t, beat('earth').start - 0.42, 0.2)); if (o <= 0) return null; return <div style={{opacity: o}}>
  <svg width={1080} height={1920} style={{position: 'absolute'}}><rect x={64} y={GY} width={14} height={GH} rx={7} fill="rgba(11,9,8,.75)" stroke="rgba(255,255,255,.55)" strokeWidth={2} /><rect x={66} y={GY + 2} width={10} height={Math.max(4, (GH - 4) * d / DEPTH)} rx={5} fill={Y} />
    {MS.filter((x) => x.gauge).map((x) => <path key={x.m} d={`M58 ${gy(x.m)}H94`} stroke={t >= when(x.m) ? Y : 'rgba(255,255,255,.6)'} strokeWidth={5} />)}<path d={`M52 ${GY + GH}H100`} stroke="#fff" strokeWidth={8} /><circle cx={71} cy={GY + GH * d / DEPTH} r={15} fill={Y} stroke={INK} strokeWidth={5} /></svg>
  {MS.filter((x) => x.gauge).map((x) => { const a = when(x.m), k = prog(t, a, 0.25, back), on = t >= a; return <Txt key={x.m} x={106} y={gy(x.m) - 20} s={on ? 42 : 36} st={10} c={on ? '#fff' : 'rgba(255,255,255,.5)'} style={{transform: `scale(${on ? mix(1.5, 1, k) : 1})`, transformOrigin: '0 50%'}}>{on ? x.name : '?'}</Txt>; })}
  <Txt x={106} y={GY + GH - 20} s={42} st={10} c={t >= HIT ? Y : '#fff'}>Bottom</Txt></div>; };

const Counter: React.FC<{t: number}> = ({t}) => { const o = prog(t, T0 - 0.1, 0.2) * (1 - prog(t, beat('earth').start - 0.42, 0.2)), d = real(t), f = clamp(t - T0, 0, FALL), v = t >= HIT ? 0 : G * f, hit = prog(t, HIT, 0.35, out); if (o <= 0) return null;
  const pop = t > HIT ? 1 + 0.14 * (1 - hit) : 1; return <div style={{opacity: o}}><Txt y={286} s={168} c={t > HIT ? Y : '#fff'} st={16} style={{fontVariantNumeric: 'tabular-nums', transform: `scale(${pop})`, transformOrigin: '0 50%'}}>{fmt(d * FT)}<span style={{fontSize: 84}}> ft</span></Txt>
    <Txt y={452} s={40} f="Mono" st={9} style={{whiteSpace: 'pre'}}>{t >= HIT ? '50.0 s  FROM THE TOP' : <>{f.toFixed(1).padStart(4)} s  <span style={{color: v > 343 ? '#FF7A3D' : Y}}>{fmt(v * MPH)} mph</span></>}</Txt></div>; };

const Marks: React.FC<{t: number}> = ({t}) => <>{[...MS, {m: -3, big: 'HEATING UP', name: '', icon: 'hot', hold: 2.4}, {m: -2, big: 'FIRST DRILLED', name: '', icon: 'year', hold: 2.3}].map((x) => { const a = x.icon === 'hot' ? beat('hot').start + 0.35 : x.icon === 'year' ? at('soviet', '1970') - 0.25  : x.icon === 'water' ? beat('water').start + 0.25 : when(x.m), h = x.hold ?? (x.icon === 'fossil' ? 2.6 : 2.7), e = clamp((t - a) / 0.22), q = clamp((t - a - h) / 0.25); if (t < a || q >= 1) return null;
  return <div key={x.m} style={{position: 'absolute', left: 600, top: 826, width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - q, transform: `translateY(${-q * 220}px) scale(${mix(0.3, 1, back(e))})`, transformOrigin: '0 0'}}>
    {x.icon === 'year' ? <Txt x={0} y={0} s={190} st={16} style={{position: 'relative', marginTop: 90}}>1970</Txt> : x.icon === 'plate' ? <svg width={260} height={260} viewBox="0 0 260 260" fill="none" stroke={Y} strokeWidth={9} strokeLinecap="round"><circle cx={130} cy={130} r={86} fill="rgba(11,9,8,.7)" /><circle cx={130} cy={130} r={54} strokeWidth={5} /><path d="M18 50V210M4 50V96Q18 116 32 96V50M242 210V50Q222 90 240 130" /></svg> : <Ic k={x.icon} t={t} />}
    <Txt x={0} y={0} s={x.big.length > 14 ? 40 : 50} c={Y} st={10} style={{position: 'relative', marginTop: 8}}>{x.big}</Txt>{x.icon === 'mine' ? <Txt x={0} y={0} s={38} st={10} style={{position: 'relative', marginTop: 12}} o={prog(t, at('mine', 'Below') - 0.1, 0.2)}>no human below</Txt> : null}</div>; })}</>;

const boot = 'M0 -300C62 -300 104 -262 112 -190C120 -110 104 -40 108 60C110 160 104 520 104 520H-104C-104 520 -110 160 -108 60C-104 -40 -124 -110 -114 -190C-104 -262 -62 -300 0 -300Z';
const Boots: React.FC<{k: number}> = ({k}) => k > 9 ? null : <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}><defs><linearGradient id="lea" x1="0" x2="1"><stop offset="0" stopColor="#2a1b12" /><stop offset=".35" stopColor="#8a5a34" /><stop offset=".6" stopColor="#6b4226" /><stop offset="1" stopColor="#1d120b" /></linearGradient><radialGradient id="toe" cx=".42" cy=".3" r=".7"><stop offset="0" stopColor="#c08a58" /><stop offset=".5" stopColor="#7a4d2c" /><stop offset="1" stopColor="#2a1a10" /></radialGradient><filter id="bl"><feGaussianBlur stdDeviation="14" /></filter></defs>
  <g transform={`translate(540 760) scale(${k})`}>{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 178} 690) rotate(${s * 7})`}><path d={boot} fill="#000" opacity={0.55} transform="translate(16 12)" filter="url(#bl)" /><path d={boot} fill="#171310" transform="scale(1.1 1.04)" /><path d={boot} fill="url(#lea)" /><path d="M0 -300C62 -300 104 -262 112 -190Q0 -120 -114 -190C-104 -262 -62 -300 0 -300Z" fill="url(#toe)" /><path d="M-112 -186Q0 -116 112 -186" fill="none" stroke="#1d120b" strokeWidth={7} /><path d="M-52 -128Q0 -108 52 -128L58 520H-58Z" fill="#3a2517" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M-58 ${-96 + i * 62}L58 ${-66 + i * 62}M58 ${-96 + i * 62}L-58 ${-66 + i * 62}`} stroke="#e2b04a" strokeWidth={11} strokeLinecap="round" /><circle cx={-64} cy={-98 + i * 62} r={8} fill="#caa15a" /><circle cx={64} cy={-98 + i * 62} r={8} fill="#caa15a" /></g>)}</g>)}</g></svg>;

const HookType: React.FC<{t: number}> = ({t}) => { const e = 1 - prog(t, beat('drop').start - 0.02, 0.2, inn); if (e <= 0) return null; return <div style={{opacity: e}}>
  <Txt y={284} s={190} st={18}>7.5 MILES</Txt><Txt y={450} s={112} c={Y} st={16}>STRAIGHT DOWN</Txt>
  </div>; };

const Bottom: React.FC<{t: number}> = ({t}) => { const a = at('bottom', 'nineteen') - 0.1, b = at('heat', '356') - 0.1, end = beat('earth').start - 0.25; if (t < a || t > end) return null; return t < b - 0.15 ? <div style={{position: 'absolute', left: 400, top: 930, transform: `scale(${mix(0.6, 1, prog(t, a, 0.25, back))})`}}><Txt x={0} y={0} s={62} c="#fff">You: 50 seconds</Txt><Txt x={0} y={74} s={106} c={Y} o={prog(t, a + 0.2, 0.15)}>Them: 19 years</Txt></div>
  : <div style={{position: 'absolute', left: 440, top: 925, transform: `scale(${mix(0.6, 1, prog(t, b, 0.25, back))})`, transformOrigin: '0 50%'}}><Txt x={0} y={0} s={230} c="#FF7A3D" st={18}>356°F</Txt><Txt x={6} y={222} s={46} o={prog(t, b + 0.7, 0.2)}>expected: 212°F</Txt></div>; };

/** Earth drawn so that its radius is 520 px: at that scale the 12.262 km hole is exactly one pixel (12.262 / 6371 × 520 = 1.0) */
const Earth: React.FC<{t: number}> = ({t}) => { const a = beat('earth').start - 0.2, z = Math.exp(mix(Math.log(230), 0, prog(t, a, 1.5, io))), cy = 1010, top = cy - 520, L = beat('loop').start, k = at('earth', 'You') - 0.1, inz = Math.exp(4.2 * prog(t, L - 0.32, 0.36, inn)), s = z * inz;
  const lay: [number, string][] = [[1, '#5b3a24'], [0.9945, '#B5401F'], [0.895, '#D8561F'], [0.546, '#F59A23'], [0.191, '#FFF1B0']]; const lb = prog(t, a + 1.45, 0.25); const y0 = mix(760, top, clamp(1 - Math.log(s) / Math.log(230)));
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #16202e, #05070b 70%)'}}><svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 130}, (_, i) => <circle key={i} cx={hash(i) * 1080} cy={hash(i, 2) * 1920} r={0.8 + hash(i, 3) * 1.8} fill="#fff" opacity={0.25 + 0.6 * hash(i, 4)} />)}
    <g transform={`translate(540 ${y0}) scale(${s}) translate(-540 ${-top})`}><circle cx={540} cy={cy} r={527} fill="#6FB6FF" opacity={0.25} />{lay.map(([r, c], i) => <circle key={i} cx={540} cy={cy} r={520 * r} fill={c} />)}<circle cx={540} cy={cy} r={520} fill="none" stroke="#3f8f5b" strokeWidth={Math.min(3, 9 / s)} /></g>
    <rect x={540 - Math.max(0.5, 0.012 * s)} y={y0} width={Math.max(1, 0.024 * s)} height={Math.max(1, s)} fill="#fff" />
    {inz < 1.05 ? <><g opacity={lb}><path d={`M700 ${top - 60}Q600 ${top - 74} 552 ${top - 12}M556 ${top - 40}L550 ${top - 9}L580 ${top - 22}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></g>
      {t > k ? <path d={`M540 ${top + 6}V${mix(top + 6, cy, prog(t, k, 0.9, io))}`} stroke={INK} strokeWidth={9} strokeDasharray="4 22" strokeLinecap="round" /> : null}<circle cx={540} cy={cy} r={16 * prog(t, k + 0.8, 0.2)} fill={INK} /></> : null}</svg>
    {inz < 1.05 ? <><Txt y={290} s={118} c={Y} o={prog(t, k, 0.2)}>{(0.2 * prog(t, k, 0.7)).toFixed(1)}% <span style={{color: '#fff', fontSize: 66}}>of the way</span></Txt><Txt x={640} y={top - 72 - 30} s={46} o={lb} style={{left: 716}}>your hole:</Txt><Txt x={716} y={top - 54} s={46} c={Y} o={lb}>1 pixel</Txt><Txt x={200} y={cy + 40} s={64} o={prog(t, k + 0.9, 0.2)} style={{width: 680, textAlign: 'center'}}>3,951 miles to go</Txt></> : null}</AbsoluteFill>; };

const state = (t: number): ShaftState => { const f = t - T0, d = real(t), L = beat('loop').start, top = t < T0 || t >= L - 0.02, hit = t >= HIT && !top;
  const dive = S(Math.min(f, FALL)), follow = 3.9, lag = prog(f, 0.1, 1.3, io); let z = Z0 + (top ? 0 : dive), cam = -follow + (top ? (t < T0 ? 0.45 * prog(t, 0.2, T0 - 0.2, io) : 0) : 0.45 + Math.max(0, z - 1.0) * mix(0.45, 1, lag)); if (!top) cam = Math.min(cam, z - 2.05); if (!top && f > 1.5) cam = z - 4.2 + 0.25 * Math.sin(t * 0.8);
  if (hit) { const h = t - HIT; cam += 1.0 * (1 - Math.exp(-h * 9)) + 0.5 * prog(t, HIT + 0.6, 8, io); }
  const v = top || hit ? 0 : V(f) / 30, sh = hit ? 46 * Math.exp(-(t - HIT) * 5) : top ? 0 : clamp(f / 50) ** 2 * 10 + 26 * MS.reduce((s, x) => s + (x.icon === 'sound' && t > when(x.m) ? Math.exp(-(t - when(x.m)) * 5) : 0), 0);
  const i = Math.floor(t * 30), enter = prog(t, 1.75, 0.7, out), lidk = top ? (t < T0 ? mix(0.45, 1, prog(t, 0, 1.0, out)) : 1 - prog(t, at('loop', 'deeper') - 0.45, 0.55, io)) : 1;
  const squeeze = hit ? prog(t, at('heat', 'squeezes') - 0.9, beat('heat').end - at('heat', 'squeezes') + 0.8, io) : 0;
  const wetA = beat('water').start - 0.3;
  return {t, cam, vel: v, torch: hit ? [mix(0.22, 0, squeeze), mix(-0.3, 0, squeeze), FLOOR - 0.2] : [mix(1.5, 0.05 * Math.sin(t * 1.1), top ? enter : 1), mix(-2.6, 0.05 * Math.cos(t * 0.9), top ? enter : 1), z], spin: hit ? 0.35 + 6 * Math.exp(-(t - HIT) * 7) : top ? 1.2 + 0.3 * Math.sin((t - T0) * 2.4) : 1.2 + 1.9 * f, lit: (hit ? (hash(i, 5) > (t - HIT < 0.9 ? 0.55 : 0.08) ? 0.85 : 0.2) * (1 - 0.6 * squeeze) : 1.0) * (top ? 0.6 : 1), floor: FLOOR,
    heat: hit ? mix(0.35, 1, prog(t, beat('heat').start - 0.2, 1.2)) : (top ? 0 : 0.5 * clamp((d - 7500) / 4700)), wet: prog(t, wetA, 0.5) * (1 - prog(t, wetA + 5, 2)), deep: top ? 0 : clamp((d - 6200) / 900), squeeze, rings: MS.filter((x) => x.icon !== 'water').map((x) => Z0 + S(when(x.m) - T0) - 0.3).sort((p, q) => Math.abs(p - cam - 8) - Math.abs(q - cam - 8)),
    lid: lidk, weld: t > L ? clamp((t - at('loop', 'sealed') + 0.25) / 0.75) : 0, shake: [sh * (hash(i, 1) - 0.5) * 2, sh * (hash(i, 2) - 0.5) * 2], glow: 1 - prog(t, T.duration - 0.5, 0.45), flash: (hit ? 1.6 * Math.exp(-(t - HIT) * 16) : 0) + 0.7 * MS.reduce((s, x) => s + (x.icon === 'sound' && t > when(x.m) ? Math.exp(-(t - when(x.m)) * 12) : 0), 0), ambient: top ? 0.2 : 0.2}; };

const Sparks: React.FC<{t: number}> = ({t}) => { const a = at('loop', 'sealed') - 0.25, k = (t - a) / 0.75; if (k < 0 || k > 1.25) return null; const n = Math.floor(t * 30); return <svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 46}, (_, i) => { const kk = clamp(k - hash(i, n) * 0.22), an = Math.PI / 2 - kk * 2 * Math.PI, x = 540 + 254 * Math.cos(an), y = 760 - 254 * Math.sin(an), th = hash(i, n + 3) * 6.283, l = 20 + hash(i, n + 7) * 130; return <path key={i} d={`M${x + Math.cos(th) * l * 0.4} ${y + Math.sin(th) * l * 0.4}L${x + Math.cos(th) * l} ${y + Math.sin(th) * l}`} stroke={i % 3 ? '#FFD36B' : '#fff'} strokeWidth={3 + hash(i, n) * 5} strokeLinecap="round" />; })}{k <= 1 ? <circle cx={540 + 254 * Math.cos(Math.PI / 2 - k * 6.283)} cy={760 - 254 * Math.sin(Math.PI / 2 - k * 6.283)} r={34} fill="#fff" style={{filter: 'blur(9px)'}} /> : null}</svg>; };

/** grit and water rushing past the camera; each streak runs from the vanishing point outward */
const Streaks: React.FC<{t: number}> = ({t}) => { const f = t - T0; if (f < 1.2 || t >= HIT) return null; const w = prog(t, beat('water').start - 0.2, 0.4) * (1 - prog(t, beat('water').start + 4.2, 1.2)), sp = 0.75 + f / 50 * 1.5, n = Math.round(14 + f * 0.5 + 60 * w);
  return <svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'screen'}}>{Array.from({length: n}, (_, i) => { const u = hash(i, 9) + (S(f) / 30) * (0.6 + 0.4 * hash(i, 2)), c = Math.floor(u), k = u - c, an = hash(i, c + 31) * 6.283, r0 = 95 / Math.max(0.06, 1 - k * 0.95), r1 = 95 / Math.max(0.06, 1 - Math.max(0, k - 0.035 * sp) * 0.95), wet = i > 14 + f * 0.5; return <path key={i} d={`M${540 + Math.cos(an) * r0} ${760 + Math.sin(an) * r0}L${540 + Math.cos(an) * r1} ${760 + Math.sin(an) * r1}`} stroke={wet ? '#BFE6FF' : t > when(9000) ? '#FFB08A' : '#FFE9C2'} strokeWidth={(wet ? 5 : 2.5) + 7 * k * k} strokeLinecap="round" opacity={(wet ? 0.75 * w : 0.42) * clamp(k * 4)} />; })}</svg>; };

const Tag: React.FC = () => <Txt y={250} s={29} f="Mono" st={8} c="#fff" style={{letterSpacing: 3}}>FREEFALL · 01 · KOLA, RUSSIA</Txt>;

export const Kola: React.FC = () => { const t = useT(), s = state(t), eA = beat('earth').start - 0.2, L = beat('loop').start; const earth = t >= eA && t < L, top = t < T0 || t >= L;
  return <AbsoluteFill><Shaft s={s} torchOn={t >= 1.75 && t < L} />
    {top || s.cam < -0.4 ? <Boots k={3.9 / Math.max(0.35, -s.cam)} /> : null}<Sparks t={t} />
    {earth ? <Earth t={t} /> : null}
    <Streaks t={t} /><Marks t={t} /><Gauge t={t} /><Counter t={t} /><Bottom t={t} />{t < T0 ? <HookType t={t} /> : null}
    {t > T.duration - 0.4 ? <div style={{opacity: prog(t, T.duration - 0.35, 0.3)}}><HookType t={0} /></div> : null}
    <Txt y={1122} s={29} f="Mono" st={9} o={prog(t, at('clock', 'This') - 0.1, 0.2) * (1 - prog(t, beat('soviet').start - 0.1, 0.2))}>COUNTER: REAL SPEED · WALLS: SLOWED</Txt><Tag /><Captions T={T} t={t} /></AbsoluteFill>; };

export const KolaCover: React.FC = () => <AbsoluteFill><Shaft s={{t: 8, cam: -2.7, vel: 0, torch: [0.05, -0.12, 0.75], spin: 2.55, lit: 1.5, floor: 900, heat: 0, wet: 0, deep: 0, squeeze: 0, rings: [], lid: 1, weld: 0, shake: [0, 0], flash: 0, ambient: 0.2}} /><Boots k={1.44} />
  <Txt y={262} s={250} st={22}>50 SECONDS</Txt><Txt y={1190} s={128} c={Y} st={20} style={{left: 0, width: 1080, textAlign: 'center'}}>TO HIT THE BOTTOM</Txt></AbsoluteFill>;
