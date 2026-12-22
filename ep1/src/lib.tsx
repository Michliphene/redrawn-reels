import React from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import art from './art.json';

export const FPS = 30, W = 1080, H = 1920;
export type Word = {w: string; start: number; end: number};
export type Timings = {duration: number; beats: {id: string; start: number; end: number; words: Word[]}[]};

const FACES: [string, string, string][] = [
  ['Bric', 'BricolageGrotesque-latin.woff2', '200 800'], ['Hand', 'Caveat-latin-700.woff2', '700'],
  ['Instr', 'InstrumentSerif-Italic-latin.woff2', '400'], ['Mono', 'JetBrainsMono-latin.woff2', '100 800'], ['Mont', 'Montserrat-VF.ttf', '100 900'],
];
if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(FACES.map(([f, file, weight]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight, stretch: '75% 100%'} as any).load().then((x) => (document.fonts as any).add(x))))
    .catch((e) => console.warn('font', e)).finally(() => continueRender(h));
}

export const useT = () => useCurrentFrame() / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic), back = Easing.out(Easing.back(1.6)), inn = Easing.in(Easing.cubic);
/** 0→1 progress starting at `a`, lasting `d` seconds */
export const prog = (t: number, a: number, d = 0.4, e: (x: number) => number = out) => e(clamp((t - a) / d));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}%-]/gu, '');
/** cue lookup: start time of the nth occurrence of a word in a beat. Throws on a wrong cue, so a script change cannot desync silently. */
export const cues = (T: Timings) => {
  const beat = (id: string) => { const b = T.beats.find((x) => x.id === id); if (!b) throw new Error('no beat ' + id); return b; };
  return {beat, at: (id: string, w: string, n = 1) => { const m = beat(id).words.filter((x) => norm(x.w) === norm(w)); if (!m[n - 1]) throw new Error(`no word "${w}" #${n} in ${id}`); return m[n - 1].start; }};
};

/** themed picture behind the scene; falls back to `children` while the picture is not there */
export const Backdrop: React.FC<{name: string; t: number; from?: number; to?: number; zoom?: [number, number]; filter?: string; x?: number; y?: number; children?: React.ReactNode}> =
  ({name, t, from = 0, to = 10, zoom = [1.06, 1.14], filter, x = 0, y = 0, children}) => {
    const file = (art as Record<string, string>)[name], k = clamp((t - from) / (to - from));
    if (!file) return children ? <AbsoluteFill style={{filter, transform: `translate(${x * k}px,${y * k}px) scale(${mix(zoom[0], zoom[1], k)})`}}>{children}</AbsoluteFill> : null;
    return <AbsoluteFill><Img src={staticFile('art/' + file)} style={{width: '100%', height: '100%', objectFit: 'cover', filter, transform: `translate(${x * k}px,${y * k}px) scale(${mix(zoom[0], zoom[1], k)})`}} /></AbsoluteFill>;
  };

export const Grain: React.FC<{o?: number; src?: string}> = ({o = 0.5, src = 'grain.jpg'}) =>
  <Img src={staticFile('art/' + src)} style={{position: 'absolute', inset: 0, width: W, height: H, mixBlendMode: 'multiply', opacity: o}} />;

/** captions: short phrases, broken on punctuation, spoken word highlighted. Kept inside the platform safe area. */
export const Captions: React.FC<{T: Timings; t: number; y?: number; hideUntil?: number; style: React.CSSProperties; hot: React.CSSProperties; box?: React.CSSProperties; max?: number}> =
  ({T, t, y = 1230, hideUntil = -1, style, hot, box, max = 26}) => {
    const lines = React.useMemo(() => { const L: Word[][] = []; for (const b of T.beats) { let c: Word[] = [], n = 0; for (const w of b.words) { if (n + w.w.length > max && c.length) { L.push(c); c = []; n = 0; } c.push(w); n += w.w.length + 1; if (/[.?!:,]$/.test(w.w) && w.w !== 'No.' && (n > 12 || /[.?!:]$/.test(w.w))) { L.push(c); c = []; n = 0; } } if (c.length) L.push(c); } for (let i = L.length - 1; i > 0; i--) { const len = (x: Word[]) => x.reduce((n, w) => n + w.w.length + 1, 0), prev = L[i - 1]; if (L[i].length === 1 && !/[.?!:]$/.test(prev[prev.length - 1].w) && len(prev) + len(L[i]) < max * 1.75) { L[i - 1] = [...prev, ...L[i]]; L.splice(i, 1); } } return L; }, [T, max]);
    if (t < hideUntil) return null;
    let i = lines.findIndex((l, k) => t < (lines[k + 1]?.[0].start ?? 1e9) - 0.04); if (i < 0) return null;
    const l = lines[i]; if (t < l[0].start - 0.06 || t > l[l.length - 1].end + 0.55) return null;
    const p = prog(t, l[0].start - 0.06, 0.16, out);
    return <div style={{position: 'absolute', left: 64, width: 866, top: y, display: 'flex', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', textWrap: 'balance', transform: `translateY(${(1 - p) * 14}px)`, opacity: 0.3 + 0.7 * p, ...box, ...style} as any}>
        {l.map((w, k) => <span key={k} style={t >= w.start - 0.03 && (k === l.length - 1 || t < l[k + 1].start - 0.03) ? {...hot, display: 'inline-block'} : {display: 'inline-block'}}>{w.w}{k < l.length - 1 ? '\u00a0' : ''}</span>)
          .flatMap((s, k) => [s, <wbr key={'b' + k} />])}
      </div></div>;
  };

export const Guides = () => <AbsoluteFill><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 250, background: 'rgba(255,0,0,.25)'}} /><div style={{position: 'absolute', left: 0, right: 0, top: 1440, bottom: 0, background: 'rgba(255,0,0,.25)'}} /><div style={{position: 'absolute', left: 930, right: 0, top: 860, height: 580, background: 'rgba(255,0,0,.25)'}} /></AbsoluteFill>;
