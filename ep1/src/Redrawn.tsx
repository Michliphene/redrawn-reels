import React from 'react';
import {AbsoluteFill} from 'remotion';
import timings from '../public/redrawn/timings.json';
import M from './map.json';
import {TimberWall} from './Decor';
import {Backdrop, Captions, Grain, Timings, back, clamp, cues, fmt, hash, inn, io, mix, out, prog, useT} from './lib';

export const T = timings as Timings;
const {at, beat} = cues(T);
const C = {fr: '#2E62B8', frD: '#1E4687', de: '#E0A02C', deN: '#8E2B22', land: '#E9DFC6', ink: '#14171F', cream: '#F6EEDB', red: '#D8342B', line: '#FFF8E6'};
type Pt = [number, number];
const E = M.east as Pt[], Wt = M.west as Pt[], HOME = M.home as Pt;

// ── when the border moves (0 = today's line on the Rhine, 1 = the 1871 line on the Vosges)
const HK = beat('hook').start;
const MOVES: [number, number, number][] = [ // start, duration, target
  [HK + 0.75, 0.42, 1], [HK + 1.45, 0.42, 0], [HK + 2.1, 0.4, 1], [HK + 2.7, 0.4, 0],
  [at('b1871', 'Germany'), 1.25, 1], [at('b1918', 'Germany'), 1.3, 0], [at('b1940', 'Nazi') + 0.1, 1.2, 1], [at('b1944', 'Strasbourg'), 1.1, 0],
];
const border = (t: number) => { let v = 0; for (const [a, d, k] of MOVES) if (t >= a) v = mix(v, k, io(clamp((t - a) / d))); return v; };
const poly = (p: Pt[]) => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');

const Map: React.FC<{t: number; de?: string; cam: [number, number, number]; k?: number; children?: React.ReactNode; labels?: boolean; frLabel?: string; home?: boolean}> =
  ({t, de = C.de, cam: [cx, cy, z], k = border(t), children, labels = true, frLabel = 'FRANCE', home = true}) => {
    const wob = Math.sin(k * Math.PI);
    const L: Pt[] = E.map((e, i) => { const w = Wt[i], j = clamp(k * 1.25 - 0.25 * (0.5 + 0.5 * Math.sin(i / 21))); return [mix(e[0], w[0], j) + wob * 7 * Math.sin(i / 9 + t * 9), mix(e[1], w[1], j)]; });
    const swept = poly(L) + E.slice().reverse().map((q) => `L${q[0]} ${q[1]}`).join('') + 'Z';
    const s = 1 / z, tr = `translate(540 830) scale(${z}) translate(${-cx} ${-cy})`;
    return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs><clipPath id="reg"><path d={M.region} /></clipPath>
        <pattern id="hat" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width={2.2} height={9} fill="rgba(0,0,0,.13)" /></pattern></defs>
      <rect width={1080} height={1920} fill="#A9BFC4" />
      <g transform={tr}>
        {Object.entries(M.countries as Record<string, string>).map(([n, d]) => <path key={n} d={d} fill={n === 'France' ? C.fr : n === 'Germany' ? de : C.land} stroke={C.ink} strokeOpacity={0.35} strokeWidth={1.6 * s} />)}
        <path d={M.region} fill={C.fr} />
        <g clipPath="url(#reg)"><path d={swept} fill={de} /></g>
        <path d={M.region} fill="url(#hat)" />
        <path d={poly(E)} fill="none" stroke={C.ink} strokeOpacity={0.55 * k} strokeWidth={2.5 * s} strokeDasharray={`${9 * s} ${7 * s}`} />
        <path d={poly(Wt)} fill="none" stroke={C.ink} strokeOpacity={0.5 * (1 - k)} strokeWidth={2.5 * s} strokeDasharray={`${9 * s} ${7 * s}`} />
        <path d={poly(L)} fill="none" stroke={C.ink} strokeWidth={17 * s} strokeLinejoin="round" strokeLinecap="round" />
        <path d={poly(L)} fill="none" stroke={C.line} strokeWidth={9 * s} strokeLinejoin="round" strokeLinecap="round" />
        {children}
      </g>
      {labels ? <g fontFamily="Mont" fontWeight={900} fill={C.cream} textAnchor="middle" style={{letterSpacing: 8}} stroke={C.ink} strokeOpacity={0.35} strokeWidth={8} paintOrder="stroke">
        <text x={226} y={905} fontSize={54}>{frLabel}</text>
        <text x={868} y={640} fontSize={48}>GERMANY</text></g> : null}
      {home ? <g transform={`translate(${540 + (HOME[0] - cx) * z} ${830 + (HOME[1] - cy) * z})`}><House t={t} /></g> : null}
    </svg>;
  };

/** her house: the only thing in the film that never moves */
const House: React.FC<{t: number; s?: number}> = ({t, s = 1}) => <g transform={`scale(${s})`}>
  <circle r={58 + 26 * ((t * 0.8) % 1)} fill="none" stroke={C.line} strokeWidth={5} opacity={1 - ((t * 0.8) % 1)} />
  <path d="M-44 8 L0 -40 L44 8 L34 8 L34 46 L-34 46 L-34 8 Z" fill={C.cream} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
  <path d="M-52 10 L0 -46 L52 10" fill="none" stroke={C.red} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
  <rect x={-13} y={6} width={26} height={40} fill={C.ink} /><circle cx={0} cy={18} r={7.5} fill={C.cream} /><path d="M-10 40 Q0 20 10 40Z" fill={C.red} /></g>;

const SIGNS: {txt: string; bg: string; fg: string; edge: string; y: string}[] = [
  {txt: 'PLACE BROGLIE', bg: '#1C479A', fg: '#fff', edge: '#fff', y: '1868'}, {txt: 'BROGLIEPLATZ', bg: '#F4EFE0', fg: '#17191E', edge: '#17191E', y: '1871'},
  {txt: 'PLACE BROGLIE', bg: '#1C479A', fg: '#fff', edge: '#fff', y: '1918'}, {txt: 'ADOLF-HITLER-PLATZ', bg: '#1A1A1C', fg: '#E9E4D6', edge: '#8E2B22', y: '1940'},
  {txt: 'PLACE BROGLIE', bg: '#1C479A', fg: '#fff', edge: '#fff', y: '1944'}];
const Sign: React.FC<{i: number; w?: number; style?: React.CSSProperties}> = ({i, w = 850, style}) => { const g = SIGNS[i], k = w / 850; return <div style={{position: 'absolute', width: w, height: 236 * k, borderRadius: 26 * k, background: `linear-gradient(170deg, rgba(255,255,255,.16), rgba(0,0,0,.2)), ${g.bg}`, boxShadow: `0 ${26 * k}px ${50 * k}px rgba(0,0,0,.55), inset 0 0 0 ${5 * k}px rgba(0,0,0,.35)`, ...style}}>
  <div style={{position: 'absolute', inset: 17 * k, border: `${7 * k}px solid ${g.edge}`, borderRadius: 14 * k, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: (g.txt.length > 14 ? 66 : 88) * k, letterSpacing: 1 * k, color: g.fg, whiteSpace: 'nowrap'}}>{g.txt}</div>
  {[[34, 34], [816, 34], [34, 202], [816, 202]].map(([x, y], j) => <div key={j} style={{position: 'absolute', left: (x - 9) * k, top: (y - 9) * k, width: 18 * k, height: 18 * k, borderRadius: 99, background: 'radial-gradient(circle at 35% 30%, #eee, #777)', boxShadow: '0 2px 3px rgba(0,0,0,.6)'}} />)}</div>; };

/** the wall of her square: the old sign drops, the new one is slammed on */
const Wall: React.FC<{t: number; a: number; b: number; i: number; swap?: number; age: number; status: string; col: string; sAt: number; year: string; note?: string; children?: React.ReactNode}> =
  ({t, a, b, i, swap, age, status, col, sAt, year, note, children}) => {
    const sw = swap ?? a, n = prog(t, sw, 0.22, inn), fall = clamp((t - sw + 0.12) / 0.7), hit = Math.max(0, 1 - (t - sw - 0.22) / 0.35) * (t > sw + 0.22 ? 1 : 0), st = prog(t, sAt, 0.3, back);
    return <AbsoluteFill style={{background: '#3b3027', transform: `translate(${Math.sin(t * 90) * 7 * hit}px, ${Math.cos(t * 70) * 7 * hit}px)`}}>
      <Backdrop name="square" t={t} from={a} to={b} filter={i === 3 ? 'saturate(.35) brightness(.6) contrast(1.1)' : i === 1 ? 'sepia(.3) brightness(1)' : 'brightness(1.12)'}><TimberWall /></Backdrop>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,12,18,.4), rgba(10,12,18,.05) 30%, rgba(10,12,18,.12) 58%, rgba(10,12,18,.35) 80%)'}} />
      {i > 0 && swap !== undefined ? <Sign i={i - 1} style={{left: 115, top: 520 + 1500 * fall * fall, transform: `rotate(${fall * 34}deg)`}} /> : null}
      {t > sw ? <Sign i={i} style={{left: 115, top: 520, transform: `scale(${mix(2.1, 1, n)}) rotate(${mix(-9, 0, n)}deg)`, opacity: n}} /> : null}
      {children}
      <div style={{position: 'absolute', left: 140, top: 830, width: 740, background: C.cream, borderRadius: 14, boxShadow: '0 18px 40px rgba(0,0,0,.5)', color: C.ink, display: 'flex', transform: 'rotate(-1.2deg)'}}>
        {[['YEAR', year], ['HER AGE', '' + age]].map(([l, v]) => <div key={l} style={{padding: '20px 26px', borderRight: `3px dashed ${C.ink}44`}}><div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 24, opacity: 0.65}}>{l}</div><div style={{fontFamily: 'Mont', fontWeight: 900, fontSize: 70, lineHeight: 1.1}}>{v}</div></div>)}
        <div style={{padding: '20px 26px', position: 'relative', flex: 1}}><div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 24, opacity: 0.65}}>SHE IS</div>
          <div style={{fontFamily: 'Mont', fontWeight: 900, fontSize: status.length > 6 ? 50 : 62, lineHeight: 1.4, whiteSpace: 'nowrap', color: col, opacity: clamp(st * 2), transform: `scale(${mix(1.7, 1, st)}) rotate(-3deg)`, transformOrigin: '30% 50%'}}>{status}</div></div></div>
      {note ? <div style={{position: 'absolute', left: 140, top: 1040, fontFamily: 'Mono', fontWeight: 700, fontSize: 27, color: C.cream, background: 'rgba(10,12,18,.72)', padding: '8px 16px', borderRadius: 8}}>{note}</div> : null}
    </AbsoluteFill>; };

const Year: React.FC<{y: string; t: number; a: number; sub?: string}> = ({y, t, a, sub}) => { const p = prog(t, a, 0.25, back); return <div style={{position: 'absolute', left: 64, top: 316, transform: `scale(${mix(1.25, 1, p)})`, transformOrigin: '0 50%'}}>
  <div style={{display: 'inline-block', background: C.ink, color: C.cream, fontFamily: 'Mont', fontWeight: 900, fontSize: 132, lineHeight: 1, padding: '10px 26px 14px', borderRadius: 14}}>{y}</div>
  {sub ? <div style={{marginTop: 12}}><span style={{background: C.cream, color: C.ink, fontFamily: 'Mono', fontWeight: 700, fontSize: 32, padding: '8px 18px', borderRadius: 8}}>{sub}</span></div> : null}</div>; };

/** people as dots crossing the border; symbolic, not routes */
const Crowd: React.FC<{t: number; a: number; n: number; dir: 1 | -1; col: string}> = ({t, a, n, dir, col}) => <g>{Array.from({length: n}, (_, i) => { const d = hash(i, 1) * 2.4, p = clamp((t - a - d) / 1.8); if (p <= 0 || p >= 1) return null; const x0 = dir < 0 ? 560 - hash(i, 2) * 90 : 560 + hash(i, 2) * 60, y0 = 700 + hash(i, 3) * 290, x = x0 + dir * 330 * io(p), y = y0 + Math.sin(p * 20 + i) * 3; return <g key={i} transform={`translate(${x} ${y})`} opacity={Math.min(1, 6 * p, 5 * (1 - p))}><circle cy={-8} r={4.6} fill={col} stroke={C.ink} strokeWidth={1.4} /><path d="M-6 8Q0 -9 6 8Z" fill={col} stroke={C.ink} strokeWidth={1.4} /></g>; })}</g>;

const Cards: React.FC<{t: number; a: number}> = ({t, a}) => { const dt = at('cards', 'D') + 0; const dHot = t > at('cards', 'German');
  return <AbsoluteFill style={{background: '#26324a'}}><Backdrop name="square" t={t} from={a} to={a + 6} filter="blur(9px) brightness(.5)"><TimberWall /></Backdrop>
    <div style={{position: 'absolute', left: 64, top: 330, fontFamily: 'Mont', fontWeight: 900, fontSize: 74, lineHeight: 1.02, color: C.cream}}>WHO WERE YOUR<br />GRANDPARENTS?</div>
    {['A', 'B', 'C', 'D'].map((l, i) => { const s = i === 3 ? dt : at('cards', l), p = prog(t, s, 0.3, back), hot = i === 3 && dHot; return <div key={l} style={{position: 'absolute', left: 78 + i * 212, top: mix(2000, hot ? 560 : 610, p), width: 200, height: 330, borderRadius: 16, background: hot ? C.red : ['#F6EEDB', '#EBDDB9', '#DCC48E', '#C9A566'][i], color: hot ? '#fff' : C.ink, transform: `rotate(${[-5, -2, 2, 5][i]}deg) scale(${hot ? 1.14 : 1})`, boxShadow: '0 20px 40px rgba(0,0,0,.45)', padding: 18, boxSizing: 'border-box', filter: dHot && !hot ? 'brightness(.72)' : 'none'}}>
      <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 21}}>CARTE<br />D'IDENTITÉ</div><div style={{fontFamily: 'Mont', fontWeight: 900, fontSize: 168, lineHeight: 1.1, textAlign: 'center'}}>{l}</div></div>; })}
    <div style={{position: 'absolute', left: 78, top: 980, fontFamily: 'Mono', fontWeight: 700, fontSize: 32, color: C.cream, lineHeight: 1.4}}>FROM DECEMBER 1918<br />A = ROOTS IN FRANCE BEFORE 1871<br />D = GERMAN FAMILY</div>
  </AbsoluteFill>; };

const Bans: React.FC<{t: number}> = ({t}) => { const a = at('b1940', 'banned'), b = at('b1940', 'beret'); const X = ({k}: {k: number}) => <path d="M0 0L300 190M300 0L0 190" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} stroke={C.red} strokeWidth={24} strokeLinecap="round" fill="none" />;
  return <AbsoluteFill style={{background: '#1b1b1f'}}><Backdrop name="square" t={t} from={a - 1} to={b + 1} filter="saturate(.2) brightness(.4) blur(4px)"><TimberWall /></Backdrop>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <g transform="translate(120 480)"><path d="M0 0H560V190H160L90 260V190H0Z" fill={C.cream} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" /><text x={280} y={128} fontFamily="Instr" fontSize={140} textAnchor="middle" fill={C.ink}>Bonjour !</text><g transform="translate(130 0)"><X k={prog(t, a, 0.3)} /></g></g>
      <g transform="translate(400 860)" opacity={prog(t, b - 0.75, 0.25)}><path d="M10 130C-30 40 120 -10 270 20C420 40 470 110 400 150C300 185 120 180 10 130Z" fill="#20304f" stroke={C.cream} strokeWidth={7} /><path d="M235 18Q240 -12 258 -22" stroke={C.cream} strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M60 146Q210 190 380 154" stroke={C.cream} strokeWidth={5} fill="none" opacity={0.6} /><g transform="translate(60 -10)"><X k={prog(t, b + 0.1, 0.3)} /></g></g>
    </svg></AbsoluteFill>; };

const Sons: React.FC<{t: number; a: number}> = ({t, a}) => { const n0 = at('sons', '130,000'), f = at('sons', 'forced'); return <AbsoluteFill style={{background: '#23252b'}}><Backdrop name="room" t={t} from={a} to={a + 6.4} filter="saturate(.3) brightness(.3) blur(7px)"><TimberWall /></Backdrop>
  <div style={{position: 'absolute', left: 64, top: 300, fontFamily: 'Mont', fontWeight: 900, fontSize: t < n0 ? 118 : 150, color: C.cream, lineHeight: 1}}>{t < n0 ? 'AUGUST 1942' : fmt(130000 * prog(t, n0, 1.1))}</div>
  <div style={{position: 'absolute', left: 70, top: 456, fontFamily: 'Mono', fontWeight: 700, fontSize: 32, color: C.cream}}>{t < n0 ? 'FORCED CONSCRIPTION ORDER' : 'EACH FIGURE = 1,000 MEN'}</div>
  <svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 130}, (_, i) => { const c = i % 13, r = Math.floor(i / 13), p = prog(t, n0 + i * 0.008, 0.2, back), g = prog(t, f + (r * 0.05 + hash(i) * 0.25), 0.35), mv = Math.max(0, t - f - 0.35) * 24; return <g key={i} transform={`translate(${104 + c * 64 + mv} ${565 + r * 62}) scale(${p})`}><circle cy={-14} r={9} fill={g > 0.5 ? '#8d9389' : C.fr} />{g > 0.5 ? <path d="M-13 -15A13 13 0 0 1 13 -15L15 -11H-15Z" fill="#5d6359" /> : null}<path d="M-13 22V4Q0 -10 13 4V22Z" fill={g > 0.5 ? '#6f756b' : C.fr} /></g>; })}</svg>
  </AbsoluteFill>; };

const Loop: React.FC<{t: number; a: number}> = ({t, a}) => { const d = at('loop', 'One'), z = prog(t, at('loop', 'And'), 0.8, inn); return <AbsoluteFill style={{background: '#3b3027'}}><Backdrop name="square" t={t} from={a} to={a + 5} filter="brightness(.6)"><TimberWall /></Backdrop>
  <AbsoluteFill style={{transform: `scale(${1 + z * 5})`, transformOrigin: '540px 1080px', opacity: 1 - clamp(z * 1.6 - 0.6)}}>
    {SIGNS.map((s, i) => { const p = prog(t, a + i * 0.13, 0.2, inn); return <div key={i} style={{opacity: p, transform: `scale(${mix(1.6, 1, p)})`, transformOrigin: `540px ${380 + i * 128}px`}}><Sign i={i} w={420} style={{left: 370, top: 312 + i * 128}} /><div style={{position: 'absolute', left: 170, top: 340 + i * 128, fontFamily: 'Mont', fontWeight: 900, fontSize: 60, color: C.cream}}>{s.y}</div></div>; })}
    <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(540 1080) scale(${1.7 * prog(t, d, 0.3, back)})`}><House t={t} /></g></svg></AbsoluteFill></AbsoluteFill>; };

const Hook: React.FC<{t: number; big?: number}> = ({t}) => { const n = MOVES.slice(0, 4).filter(([a, d]) => t >= a + d * 0.5).length; return <><Map t={t} cam={[590, 760, 1.18]} labels />
  <div style={{position: 'absolute', left: 64, top: 300, width: 900, fontFamily: 'Mont', fontWeight: 900, fontSize: 104, lineHeight: 0.98, color: C.cream, letterSpacing: -2, textShadow: `0 0 26px ${C.ink}, 0 5px 0 ${C.ink}`}}>SHE NEVER<br />MOVED.</div>
  <div style={{position: 'absolute', left: 64, top: 1075, fontFamily: 'Mont', fontWeight: 900, fontSize: 58, color: C.ink, background: C.cream, padding: '10px 24px', borderRadius: 12}}>THE BORDER DID{n ? ` × ${n}` : ' × 4'}</div></>; };

export const Redrawn: React.FC = () => {
  const t = useT();
  const s1868 = beat('b1868').start - 0.15, s1871 = beat('b1871').start - 0.1, w1871 = at('b1871', 'New') - 0.1, sOpt = beat('option').start - 0.1, s1918 = beat('b1918').start - 0.1, w1918 = at('b1918', 'old') - 0.25, sCards = beat('cards').start - 0.1, wOut = at('cards', 'More') - 0.15,
    s1940 = beat('b1940').start - 0.1, wBan = at('b1940', 'Speaking') - 0.1, wSq = at('b1940', 'And') - 0.1, sSons = beat('sons').start - 0.1, s1944 = beat('b1944').start - 0.1, w1944 = at('b1944', 'first') - 0.25, sLoop = beat('loop').start - 0.1, end = at('loop', 'time,');
  const slow = (a: number, x: number, y: number, z0: number, z1: number, d = 6): [number, number, number] => [x, y, mix(z0, z1, clamp((t - a) / d))];
  let sc: React.ReactNode;
  if (t < s1868 || t > end - 0.05) sc = <Hook t={t > end - 0.05 ? 0 : t} />;
  else if (t < s1871) sc = <Wall t={t} a={s1868} b={s1871} i={0} swap={s1868 + 0.1} year="1868" age={0} status="FRENCH" col={C.fr} sAt={at('b1868', 'French.')} note="SHE IS IMAGINED. THE DATES ARE REAL." />;
  else if (t < w1871) sc = <><Map t={t} cam={slow(s1871, 600, 790, 1.15, 1.5)} /><Year y="1871" t={t} a={s1871} sub="TREATY OF FRANKFURT" /></>;
  else if (t < sOpt) sc = <Wall t={t} a={w1871} b={sOpt} i={1} swap={at('b1871', 'Broglieplatz.') - 0.1} year="1871" age={3} status="GERMAN" col="#B87A10" sAt={at('b1871', 'German.')} />;
  else if (t < s1918) sc = <><Map t={t} cam={slow(sOpt, 520, 800, 1.35, 1.5, 8)}><Crowd t={t} a={at('option', 'packing')} n={90} dir={-1} col={C.cream} /></Map><Year y="1872" t={t} a={sOpt} sub="STAY FRENCH = LEAVE BY 1 OCTOBER" /></>;
  else if (t < w1918) sc = <><Map t={t} cam={slow(s1918, 600, 790, 1.5, 1.2)} /><Year y="1918" t={t} a={s1918} /></>;
  else if (t < sCards) sc = <Wall t={t} a={w1918} b={sCards} i={2} swap={at('b1918', 'sign')} year="1918" age={50} status="FRENCH" col={C.fr} sAt={at('b1918', 'French')} />;
  else if (t < wOut) sc = <Cards t={t} a={sCards} />;
  else if (t < s1940) sc = <><Map t={t} cam={slow(wOut, 690, 800, 1.35, 1.5, 5)}><Crowd t={t} a={wOut + 0.1} n={110} dir={1} col={C.de} /></Map><Year y={fmt(100000 * prog(t, at('cards', '100,000'), 0.6)) + '+'} t={t} a={wOut} sub="GERMANS EXPELLED, 1918–21" /></>;
  else if (t < wBan) sc = <><Map t={t} de={C.deN} frLabel="OCCUPIED" cam={slow(s1940, 600, 790, 1.2, 1.55, 4)} /><Year y="1940" t={t} a={s1940} sub="ANNEXED IN PRACTICE, NO TREATY" /></>;
  else if (t < wSq) sc = <Bans t={t} />;
  else if (t < sSons) sc = <Wall t={t} a={wSq} b={sSons} i={3} swap={at('b1940', 'Adolf-Hitler-Platz.') - 0.12} year="1940" age={72} status="“GERMAN”" col={C.deN} sAt={at('b1940', 'square?') + 0.1} />;
  else if (t < s1944) sc = <Sons t={t} a={sSons} />;
  else if (t < w1944) sc = <><Map t={t} de={C.deN} cam={slow(s1944, 600, 790, 1.55, 1.2, 4)} /><Year y="1944" t={t} a={s1944} sub="23 NOVEMBER" /></>;
  else if (t < sLoop) sc = <Wall t={t} a={w1944} b={sLoop} i={4} swap={at('b1944', 'sign')} year="1944" age={76} status="FRENCH" col={C.fr} sAt={at('b1944', 'French,')} />;
  else sc = <><Map t={0} cam={[590, 760, 1.18]} /><Loop t={t} a={sLoop} /></>;
  return <AbsoluteFill>{sc}<Grain o={0.55} />
    <div style={{position: 'absolute', left: 64, top: 254, fontFamily: 'Mono', fontWeight: 700, fontSize: 28, letterSpacing: 3, color: C.cream, background: C.ink, padding: '4px 14px', borderRadius: 8}}>REDRAWN · EP 1</div>
    <Captions T={T} t={t} y={1215} style={{fontFamily: 'Mont', fontWeight: 800, fontSize: 60, lineHeight: 1.14, color: '#fff', background: 'rgba(20,23,31,.88)', padding: '12px 26px 16px', borderRadius: 16}} hot={{color: '#FFC94D'}} /></AbsoluteFill>;
};

export const RedrawnCover: React.FC = () => <AbsoluteFill><Map t={0.4} k={0.5} cam={[600, 800, 1.3]} labels={false} />
  <div style={{position: 'absolute', left: 70, top: 330, fontFamily: 'Mont', fontWeight: 900, fontSize: 158, lineHeight: 0.92, letterSpacing: -5, color: C.cream, textShadow: `0 8px 0 ${C.ink}, 0 0 40px ${C.ink}`}}>SHE<br />NEVER<br />MOVED.</div>
  <div style={{position: 'absolute', left: 70, top: 1130, fontFamily: 'Mont', fontWeight: 900, fontSize: 84, lineHeight: 1.04, color: C.ink, background: C.cream, padding: '20px 32px', borderRadius: 18}}>HER COUNTRY<br />CHANGED 4 TIMES</div>
  <div style={{position: 'absolute', left: 74, top: 1390, fontFamily: 'Mono', fontWeight: 700, fontSize: 36, letterSpacing: 4, color: C.cream, background: C.ink, padding: '6px 18px', borderRadius: 8}}>REDRAWN · EP 1</div><Grain o={0.55} /></AbsoluteFill>;
