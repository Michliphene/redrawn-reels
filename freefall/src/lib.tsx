import React from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
export const FPS = 30, W = 1080, H = 1920;
export type Word = {w: string; start: number; end: number};
export type Timings = {duration: number; beats: {id: string; start: number; end: number; words: Word[]}[]};
if (typeof document !== 'undefined') { const h = delayRender('fonts');
  Promise.all([['Bric', 'BricolageGrotesque-latin.woff2', '200 800'], ['Mono', 'JetBrainsMono-latin.woff2', '100 800']].map(([f, file, weight]) => new FontFace(f, `url(${staticFile('fonts/' + file)})`, {weight, stretch: '75% 100%'} as any).load().then((x) => (document.fonts as any).add(x)))).catch((e) => console.warn('font', e)).finally(() => continueRender(h)); }
export const useT = () => useCurrentFrame() / FPS;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic), back = Easing.out(Easing.back(1.7)), inn = Easing.in(Easing.cubic);
export const prog = (t: number, a: number, d = 0.4, e: (x: number) => number = out) => e(clamp((t - a) / d));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}%.-]/gu, '').replace(/[.]$/, '');
export const cues = (T: Timings) => { const beat = (id: string) => { const b = T.beats.find((x) => x.id === id); if (!b) throw new Error('no beat ' + id); return b; };
  return {beat, at: (id: string, w: string, n = 1) => { const m = beat(id).words.filter((x) => norm(x.w) === norm(w)); if (!m[n - 1]) throw new Error(`no word "${w}" in ${id}`); return m[n - 1].start; }}; };
export const Captions: React.FC<{T: Timings; t: number; y?: number; max?: number}> = ({T, t, y = 1205, max = 22}) => {
  const lines = React.useMemo(() => { const L: Word[][] = []; for (const b of T.beats) { let c: Word[] = [], n = 0; for (const w of b.words) { if (n + w.w.length > max && c.length) { L.push(c); c = []; n = 0; } c.push(w); n += w.w.length + 1; if (/[.?!]$/.test(w.w) || (/[:,]$/.test(w.w) && n > 7)) { L.push(c); c = []; n = 0; } } if (c.length) L.push(c); }
    for (let i = L.length - 1; i > 0; i--) { const p = L[i - 1]; if (L[i].length === 1 && !/[.?!:]$/.test(p[p.length - 1].w)) { L[i - 1] = [...p, ...L[i]]; L.splice(i, 1); } } return L; }, [T, max]);
  const i = lines.findIndex((l, k) => t < (lines[k + 1]?.[0].start ?? 1e9) - 0.04), l = lines[i]; if (!l || t < l[0].start - 0.06 || t > l[l.length - 1].end + 0.45) return null;
  const p = prog(t, l[0].start - 0.06, 0.14);
  return <div style={{position: 'absolute', left: 64, width: 866, top: y, textAlign: 'center', textWrap: 'balance', fontFamily: 'Bric', fontWeight: 800, fontStretch: '80%', fontSize: 78, lineHeight: 1.04, letterSpacing: -1, color: '#fff', WebkitTextStroke: '14px rgba(8,6,5,.92)', paintOrder: 'stroke fill', transform: `scale(${mix(0.94, 1, p)})`} as any}>
    {l.map((w, k) => <React.Fragment key={k}><span style={{color: t >= w.start - 0.03 && (k === l.length - 1 || t < l[k + 1].start - 0.03) ? '#FFD92E' : '#fff'}}>{w.w}</span>{' '}</React.Fragment>)}</div>; };
export const Guides = () => <AbsoluteFill><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 250, background: 'rgba(255,0,0,.25)'}} /><div style={{position: 'absolute', left: 0, right: 0, top: 1440, bottom: 0, background: 'rgba(255,0,0,.25)'}} /><div style={{position: 'absolute', left: 930, right: 0, top: 860, height: 580, background: 'rgba(255,0,0,.25)'}} /></AbsoluteFill>;
