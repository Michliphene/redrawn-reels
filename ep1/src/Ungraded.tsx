import React from 'react';
import {AbsoluteFill} from 'remotion';
import timings from '../public/ungraded/timings.json';
import {Backdrop, Captions, Grain, Timings, back, clamp, cues, hash, inn, io, mix, out, prog, useT} from './lib';

export const T = timings as Timings;
const {at, beat} = cues(T);
const K = {ink: '#23262E', blue: '#1F55C4', red: '#D23A2E', green: '#2C8C4B', page: '#FBF7EA', grid: '#B9D3E6', yel: '#FFD84A'};

/** a pen stroke drawn on between a and a+d */
const P: React.FC<{d: string; t: number; a?: number; dur?: number; c?: string; w?: number; fill?: string; fo?: number}> = ({d, t, a = -9, dur = 0.4, c = K.ink, w = 7, fill = 'none', fo = 1}) => { const p = prog(t, a, dur, io); if (p <= 0) return null; return <><path d={d} fill={fill} fillOpacity={fo * clamp(p * 2 - 1)} /><path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={p >= 1 ? undefined : '1 1.2'} strokeDashoffset={p >= 1 ? 0 : 1 - p} /></>; };
const Tx: React.FC<{x: number; y: number; s: number; t?: number; a?: number; c?: string; anchor?: 'start' | 'middle' | 'end'; r?: number; children: string}> = ({x, y, s, t = 0, a = -9, c = K.ink, anchor = 'start', r = 0, children}) => { const p = prog(t, a, 0.012 * children.length + 0.18, (z) => z), n = Math.ceil(children.length * p); if (p <= 0) return null; return <text x={x} y={y} fontFamily="Hand" fontSize={s} fill={c} textAnchor={anchor} transform={r ? `rotate(${r} ${x} ${y})` : undefined}>{children.slice(0, n)}<tspan fill="none">{children.slice(n)}</tspan></text>; };

/** the page everything is drawn on; the pen line "boils" at 6 fps like a flip-book */
const Page: React.FC<{t: number; children: React.ReactNode; tilt?: number; z?: number; id: string}> = ({t, children, tilt = 0, z = 1, id}) => <AbsoluteFill style={{background: '#8b6b4d'}}>
  <Backdrop name="desk" t={t} from={0} to={72} zoom={[1.05, 1.2]}><AbsoluteFill style={{background: 'repeating-linear-gradient(92deg, #a37b55 0 90px, #956d49 90px 96px, #9d7550 96px 200px)'}} /></Backdrop>
  <div style={{position: 'absolute', left: 26, top: 208, width: 1028, height: 1500, transform: `rotate(${tilt}deg) scale(${z})`, background: K.page, borderRadius: '10px 26px 26px 10px', boxShadow: '0 30px 60px rgba(30,15,5,.55), 0 4px 0 #e2dcc8, 0 8px 0 #f3eddb'}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 'inherit', backgroundImage: `linear-gradient(${K.grid}77 2px, transparent 2px), linear-gradient(90deg, ${K.grid}77 2px, transparent 2px)`, backgroundSize: '47px 47px'}} />
    <Grain o={0.35} src="paper.jpg" />
  </div>
  <svg width={1080} height={1920} style={{position: 'absolute', transform: `rotate(${tilt}deg) scale(${z})`}}>
    <defs><filter id={'boil' + id} x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={1 + (Math.floor(t * 6) % 4)} /><feDisplacementMap in="SourceGraphic" scale={9} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    <g filter={`url(#boil${id})`}>{children}</g></svg></AbsoluteFill>;

// ── the four solids of the 2007 study, drawn in a 200×200 box centred on 0,0
type Solid = 'wedge' | 'cone' | 'spheroid' | 'half';
const S4: Solid[] = ['wedge', 'cone', 'spheroid', 'half'];
const SOL: Record<Solid, {name: string; f: string; d: string[]; col: string}> = {
  wedge: {name: 'WEDGE', f: '(r²hπ) / 2', col: '#7FB2F0', d: ['M-62 -72L-62 58A62 22 0 0 0 62 58L62 10Q-5 -88 -62 -72Z', 'M-62 -72Q30 -70 62 10', 'M-62 58A62 22 0 0 1 62 58']},
  cone: {name: 'SPHERICAL CONE', f: '(2r²hπ) / 3', col: '#F6B25C', d: ['M0 84L-66 -30A78 78 0 0 1 66 -30Z', 'M-66 -30A66 20 0 0 0 66 -30']},
  spheroid: {name: 'SPHEROID', f: '(4r²hπ) / 3', col: '#8FD19E', d: ['M-88 0A88 58 0 1 0 88 0A88 58 0 1 0 -88 0Z', 'M-88 0A88 22 0 0 0 88 0']},
  half: {name: 'HALF CONE', f: '(7r²hπ) / 3', col: '#EE9BB4', d: ['M-40 -58L-80 56A80 24 0 0 0 80 56L40 -58A40 12 0 0 0 -40 -58Z', 'M-40 -58A40 12 0 0 0 40 -58']},
};
const Shape: React.FC<{k: Solid; x: number; y: number; s?: number; t: number; a?: number; dur?: number; w?: number}> = ({k, x, y, s = 1, t, a = -9, dur = 0.5, w = 7}) => <g transform={`translate(${x} ${y}) scale(${s})`}>{SOL[k].d.map((d, i) => <P key={i} d={d} t={t} a={a + i * dur * 0.5} dur={dur} w={w / s} fill={i ? 'none' : SOL[k].col} fo={0.75} />)}</g>;
const tick = 'M-20 2L-5 18L24 -20', cross = 'M-17 -17L17 17M17 -17L-17 17';

const Hook: React.FC<{t: number}> = ({t}) => <Page t={t} id="h" tilt={-1.2} z={1.02 + 0.05 * clamp(t / 4.4)}>
  <Tx x={90} y={440} s={92}>In practice:</Tx><Tx x={90} y={640} s={250} c={K.green}>89%</Tx><P t={t} d="M560 560L600 610L700 460" c={K.green} w={18} />
  <P t={t} d="M330 680C300 760 420 770 400 860M360 830L400 868L440 822" w={11} />
  <Tx x={400} y={890} s={92}>On the test:</Tx>{t < at('hook', '20%') ? <Tx x={640} y={1080} s={210} c="#9aa0ab" anchor="middle">?</Tx> : null}
  <g transform={`translate(640 1080) scale(${mix(1.8, 1, prog(t, at('hook', '20%'), 0.22, inn))})`} opacity={prog(t, at('hook', '20%'), 0.1)}><Tx x={0} y={0} s={250} c={K.red} anchor="middle">20%</Tx></g>
  <P t={t} a={at('hook', 'test.')} dur={0.5} d="M395 1010C380 850 920 820 925 990C930 1140 420 1170 400 1000C395 940 520 880 700 868" c={K.red} w={11} />
  <Tx x={110} y={1190} s={84} t={t} a={at('hook', 'Same')} r={-3}>Same students!</Tx>
</Page>;

const Setup: React.FC<{t: number}> = ({t}) => { const a = beat('setup').start; return <Page t={t} id="s" tilt={0.8}>
  <Tx x={90} y={400} s={100} t={t} a={a}>4 shapes, 4 formulas</Tx><P t={t} a={a + 0.5} d="M90 425Q400 445 780 418" c={K.blue} w={9} />
  {S4.map((k, i) => { const x = 290 + (i % 2) * 440, y = 610 + Math.floor(i / 2) * 370, b = a + 0.7 + i * 0.62; return <g key={k}><Shape k={k} x={x} y={y} s={1.25} t={t} a={b} /><Tx x={x} y={y + 172} s={62} t={t} a={b + 0.35} anchor="middle" c={K.blue}>{'V = ' + SOL[k].f}</Tx></g>; })}
</Page>; };

const M16 = [0, 1, 2, 3, 0, 2, 3, 1, 3, 0, 1, 2, 1, 3, 2, 0];
const wrongB = new Set([3, 9]), wrongM = new Set([0, 1, 2, 4, 6, 9]); // 14/16 ≈ 89 %, 10/16 ≈ 60 %: drawn to match the averages
const Row16: React.FC<{t: number; y: number; order: number[]; a: number; each: number; wrong: Set<number>; slots: number}> = ({t, y, order, a, each, wrong, slots}) => <>{order.map((_, i) => <P key={'s' + i} t={t} a={slots + i * 0.05} dur={0.2} w={3} c="#b9bdc6" d={`M${82 + (i % 8) * 108} ${y - 48 + Math.floor(i / 8) * 150}h92v112h-92Z`} />)}{order.map((s, i) => { const x = 128 + (i % 8) * 108, yy = y + Math.floor(i / 8) * 150, b = a + i * each; return <g key={i}><Shape k={S4[s]} x={x} y={yy} s={0.44} t={t} a={b} dur={0.2} w={5} /><g transform={`translate(${x + 24} ${yy + 52}) scale(.8)`}><P t={t} a={b + 0.22} dur={0.12} d={wrong.has(i) ? cross : tick} c={wrong.has(i) ? K.red : K.green} w={9} /></g></g>; })}</>;
const Groups: React.FC<{t: number}> = ({t}) => { const a = beat('block').start, b = at('block', 'wedges.') - 0.4, m = beat('mix').start, w = at('mix', 'Wedge,'), trap = beat('trap').start, tr = at('trap', 'trap.');
  const s1 = at('block', '89%'), s2 = at('mix', '60%.'); return <Page t={t} id="g" tilt={-0.5} z={t > trap ? mix(1, 1.04, prog(t, trap, 0.4)) : 1}>
  <Tx x={90} y={370} s={84} t={t} a={a} c={K.blue}>Group 1: in blocks</Tx>
  <Row16 t={t} y={450} order={[0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]} a={b} each={0.29} wrong={wrongB} slots={a + 0.6} />
  <g transform={`translate(800 372) scale(${prog(t, s1, 0.3, back)})`}><Tx x={0} y={0} s={130} c={K.blue} anchor="middle">89%</Tx></g>
  <P t={t} a={m} dur={0.4} d="M80 722Q500 736 990 716" w={5} c="#8a8f99" />
  <Tx x={90} y={810} s={84} t={t} a={m} c={K.red}>Group 2: shuffled</Tx>
  <Row16 t={t} y={890} order={M16} a={w - 0.05} each={0.2} wrong={wrongM} slots={m + 0.6} />
  <g transform={`translate(800 812) scale(${prog(t, s2, 0.3, back)})`}><Tx x={0} y={0} s={130} c={K.red} anchor="middle">60%</Tx></g>
  <P t={t} a={trap + 0.7} dur={0.4} d="M700 268L716 200L756 240L792 188L826 240L868 202L880 268Z" c="#B07A00" fill={K.yel} w={8} />
  <P t={t} a={tr - 0.1} dur={0.35} d="M660 200L920 400M915 190L665 405" c={K.red} w={20} />
</Page>; };

/** the reversal: two bars, a week apart */
const Bars: React.FC<{t: number}> = ({t}) => { const a = beat('test').start, r1 = at('test', '20%.'), r2 = at('test', '63%.'), base = 1080, H = 6.1;
  const v1 = mix(89, 20, prog(t, r1, 0.55, inn)), v2 = mix(60, 63, prog(t, r2, 0.5, back)); const bar = (x: number, v: number, c: string) => <g><rect x={x} y={base - v * H} width={250} height={v * H} fill={c} opacity={0.22} /><clipPath id={'c' + x}><rect x={x} y={base - v * H} width={250} height={v * H} /></clipPath><g clipPath={`url(#c${x})`}>{Array.from({length: 40}, (_, i) => <path key={i} d={`M${x - 30} ${base - i * 26}L${x + 290} ${base - i * 26 - 120}`} stroke={c} strokeWidth={6} />)}</g><path d={`M${x} ${base}V${base - v * H}H${x + 250}V${base}`} fill="none" stroke={c} strokeWidth={9} strokeLinejoin="round" /><text x={x + 125} y={base - v * H - 24} fontFamily="Hand" fontSize={150} fill={c} textAnchor="middle">{Math.round(v)}%</text></g>;
  const ghost = (x: number, v: number, s: number) => t > s + 0.2 ? <path d={`M${x - 14} ${base - v * H}H${x + 264}`} stroke="#8a8f99" strokeWidth={6} strokeDasharray="16 14" /> : null;
  const sw = prog(t, a, 0.5, io); return <Page t={t} id="b" tilt={0.6}>
  <Tx x={90} y={380} s={104} t={t} a={a}>One week later…</Tx>
  <Tx x={990} y={380} s={70} c={K.ink} anchor="end">{t < at('test', 'real') ? 'practice' : 'THE TEST'}</Tx>
  {bar(170, v1, K.blue)}{bar(590, v2, K.red)}{ghost(170, 89, r1)}
  <path d="M100 1080Q500 1090 960 1078" stroke={K.ink} strokeWidth={8} fill="none" opacity={sw} />
  <Tx x={295} y={1150} s={70} c={K.blue} anchor="middle">blocks</Tx><Tx x={715} y={1150} s={70} c={K.red} anchor="middle">shuffled</Tx>
</Page>; };

const Why: React.FC<{t: number}> = ({t}) => { const a = at('why', 'In') - 0.1, s = at('why', 'Shuffled,') - 0.1; return <Page t={t} id="w" tilt={-0.7}>
  <Tx x={90} y={370} s={88} t={t} a={beat('why').start} c={K.blue}>Block: copy the line above</Tx>
  {[0, 1, 2].map((i) => <g key={i}><Shape k="wedge" x={180} y={455 + i * 112} s={0.46} t={t} a={a + i * 0.45} dur={0.2} w={5} /><Tx x={270} y={478 + i * 112} s={74} t={t} a={a + 0.15 + i * 0.45}>{'V = ' + SOL.wedge.f}</Tx>{i ? <P t={t} a={a + 0.1 + i * 0.45} dur={0.3} d={`M720 ${356 + i * 112}C810 ${370 + i * 112} 810 ${450 + i * 112} 725 ${458 + i * 112}M755 ${436 + i * 112}L722 ${459 + i * 112}L758 ${478 + i * 112}`} c={K.blue} w={8} /> : null}</g>)}
  {t > s ? <><P t={t} a={s} d="M80 770Q500 784 990 764" w={5} c="#8a8f99" /><Tx x={90} y={855} s={88} t={t} a={s} c={K.red}>Shuffled: which one?</Tx>
    <Shape k={S4[Math.floor(clamp((t - s) / 1.05, 0, 3.99)) % 4]} x={205} y={1015} s={1} t={t} />
    <Tx x={205} y={1160} s={58} anchor="middle" c={K.red}>?</Tx>
    {S4.map((k, i) => { const cur = Math.floor(clamp((t - s) / 1.05, 0, 3.99)), u = (t - s) / 1.05 - cur, picked = cur === i && u > 0.45; return <g key={k}><P t={t} a={s + 0.1 + i * 0.08} dur={0.25} d={`M430 ${900 + i * 74}H880V${962 + i * 74}H430Z`} w={picked ? 9 : 4} c={picked ? K.red : K.ink} fill={picked ? K.yel : '#fff'} /><Tx x={655} y={948 + i * 74} s={56} t={t} a={s + 0.2 + i * 0.08} anchor="middle">{SOL[k].f}</Tx>{picked ? <P t={t} a={s + (cur + 0.45) * 1.05} dur={0.2} d={`M318 1010Q370 ${960 + i * 74} 418 ${931 + i * 74}`} c={K.red} w={9} /> : null}</g>; })}</> : null}
</Page>; };

const Big: React.FC<{t: number}> = ({t}) => { const a = beat('big').start, n = at('big', '54'), r1 = at('big', '38%.'), r2 = at('big', '61%.'), sup = at('big', 'One'); const up = prog(t, sup, 0.5, io);
  return <Page t={t} id="l" tilt={0.5}>
  {t < n - 0.1 ? <><Tx x={90} y={400} s={104} t={t} a={a}>Only 18 students…</Tx>{Array.from({length: 18}, (_, i) => <g key={i} transform={`translate(${170 + (i % 6) * 145} ${590 + Math.floor(i / 6) * 190})`}><P t={t} a={a + 0.3 + i * 0.05} dur={0.2} d="M0 -58A28 28 0 1 1 -1 -58M0 0V60M-34 24H34M0 60L-26 100M0 60L26 100" c={i % 2 ? K.red : K.blue} w={7} /></g>)}</>
    : <><Tx x={90} y={385} s={104} t={t} a={n - 0.05}>54 real classes</Tx><Tx x={92} y={452} s={56} t={t} a={n + 0.5} c="#6b7180">787 seventh graders, 4 months</Tx>
      <g transform={`translate(0 ${0})`} opacity={1 - up}>{Array.from({length: 54}, (_, i) => { const left = i % 9; return <g key={i} transform={`translate(${128 + left * 100} ${545 + Math.floor(i / 9) * 98})`}><P t={t} a={n + i * 0.018} dur={0.15} d="M-36 -26H36V30H-36ZM-20 -8H20M-20 8H10" c={i % 2 ? K.red : K.blue} w={6} /></g>; })}</g>
      {t > sup ? <><Tx x={92} y={560} s={74} t={t} a={at('big', 'surprise') - 0.1} c={K.ink}>Surprise test, 1 month later:</Tx>
        {([['blocked', 38, K.blue, r1, 690], ['shuffled', 61, K.red, r2, 910]] as [string, number, string, number, number][]).map(([l, v, c, s, y]) => { const p = prog(t, s - 0.45, 0.6, out), w = v * 9.2 * p; return <g key={l}><Tx x={92} y={y - 14} s={66} c={c}>{l}</Tx><P t={t} a={sup} d={`M92 ${y}H${92 + 850}V${y + 110}H92Z`} w={4} c="#9aa0ab" /><rect x={92} y={y} width={w} height={110} fill={c} opacity={0.75} />{Array.from({length: Math.floor(w / 24)}, (_, i) => <path key={i} d={`M${96 + i * 24} ${y + 106}L${116 + i * 24} ${y + 4}`} stroke="#fff" strokeWidth={4} opacity={0.35} />)}{t > s - 0.1 ? <Tx x={92 + w + 24} y={y + 92} s={130} c={c}>{v + '%'}</Tx> : null}</g>; })}</> : null}</>}
</Page>; };

const Do: React.FC<{t: number}> = ({t}) => { const a = beat('do').start, c = at('do', 'Take'), o = at('do', 'One'), g = at('do', 'go'), rot = Math.max(0, t - g); return <Page t={t} id="d" tilt={-0.6}>
  <g opacity={1 - prog(t, c - 0.1, 0.25)}><Tx x={90} y={400} s={104} t={t} a={a}>Tonight, not this:</Tx>{Array.from({length: 10}, (_, i) => <Shape key={i} k="wedge" x={190 + (i % 5) * 172} y={590 + Math.floor(i / 5) * 230} s={0.8} t={t} a={a + 0.4 + i * 0.05} dur={0.2} />)}<P t={t} a={at('do', 'same')} dur={0.4} d="M110 470L960 960M950 460L120 970" c={K.red} w={20} /></g>
  {t > c - 0.05 ? <><Tx x={90} y={400} s={104} t={t} a={c}>Tonight:</Tx>
    {[2, 5, 7].map((n, i) => <g key={n} transform={`translate(${220 + i * 300} 610) rotate(${[-4, 1, 4][i]})`}><P t={t} a={c + 0.15 + i * 0.22} d="M-112 -140H112V140H-112ZM-88 -140V140" fill={['#CFE0FA', '#FBE2BD', '#D4EFDA'][i]} /><Tx x={14} y={-30} s={52} t={t} a={c + 0.3 + i * 0.22} anchor="middle">chapter</Tx><Tx x={14} y={70} s={120} t={t} a={c + 0.4 + i * 0.22} anchor="middle">{'' + n}</Tx></g>)}
    {[0, 1, 2].map((i) => <g key={i}><P t={t} a={o + i * 0.25} dur={0.25} d={`M${220 + i * 300} 775V850M${198 + i * 300} 830L${220 + i * 300} 855L${242 + i * 300} 830`} c={K.red} w={9} /><g transform={`translate(${220 + i * 300} 930)`}><P t={t} a={o + 0.15 + i * 0.25} d="M-46 -46H46V46H-46Z" fill={K.yel} /><Tx x={0} y={26} s={84} t={t} a={o + 0.2 + i * 0.25} anchor="middle">1</Tx></g></g>)}
    <P t={t} a={g} dur={0.7} d="M860 990C860 1130 240 1140 215 1000M185 1040L213 992L252 1030" c={K.green} w={12} /><Tx x={520} y={1150} s={70} t={t} a={g + 0.3} c={K.green} anchor="middle">again!</Tx></> : null}
</Page>; };

const LoopS: React.FC<{t: number}> = ({t}) => { const a = beat('loop').start, w = at('loop', 'worse.'), n = at('loop', 'now'); return <Page t={t} id="o" tilt={0.7}>
  <Tx x={90} y={420} s={120} t={t} a={a} c={K.red}>slower ✗</Tx><Tx x={90} y={560} s={120} t={t} a={at('loop', 'feels')} c={K.red}>feels worse ✗</Tx><Tx x={90} y={740} s={150} t={t} a={w + 0.25} c={K.green}>you remember</Tx><P t={t} a={w + 0.7} d="M90 770Q400 800 800 762" c={K.green} w={12} />
  <g transform="translate(520 980)"><P t={t} a={n} dur={0.6} d="M0 -110A110 110 0 1 1 -1 -110" fill={K.yel} w={9} /><P t={t} a={n + 0.4} dur={0.2} d="M-40 -28V-8M40 -28V-8" w={13} /><P t={t} a={n + 0.5} dur={0.4} d="M-54 28Q0 86 54 28" w={11} /></g>
</Page>; };

export const Ungraded: React.FC = () => { const t = useT(), g = 0.12, b = (id: string) => beat(id).start - g, end = T.duration - 0.14;
  const sc = t < b('setup') || t > end ? <Hook t={t > end ? 0 : t} /> : t < b('block') ? <Setup t={t} /> : t < b('test') ? <Groups t={t} /> : t < b('why') ? <Bars t={t} /> : t < b('big') ? <Why t={t} /> : t < b('do') ? <Big t={t} /> : t < b('loop') ? <Do t={t} /> : <LoopS t={t} />;
  const cuts = ['setup', 'block', 'test', 'why', 'big', 'do', 'loop'].map(b), c = cuts.filter((x) => t >= x).pop(), turn = c === undefined ? 1 : prog(t, c, 0.3, out);
  return <AbsoluteFill>{sc}
    {turn < 1 ? <div style={{position: 'absolute', left: 26, top: 208, width: 1028, height: 1500, background: `linear-gradient(90deg, ${K.page}, #e9e2cd 70%, #cfc6ac)`, transformOrigin: '0 50%', transform: `perspective(2400px) rotateY(${-turn * 100}deg)`, borderRadius: '10px 26px 26px 10px'}} /> : null}
    <div style={{position: 'absolute', left: 90, top: 250, fontFamily: 'Mono', fontWeight: 700, fontSize: 27, letterSpacing: 3, color: '#5b6170'}}>UNGRADED · 001</div>
    <Captions T={T} t={t} y={1225} style={{fontFamily: 'Bric', fontWeight: 800, fontSize: 66, lineHeight: 1.1, color: K.ink}} hot={{background: K.yel, boxShadow: `0 0 0 8px ${K.yel}`, borderRadius: 4}} /></AbsoluteFill>; };

export const UngradedCover: React.FC = () => <Page t={0} id="c" tilt={-1.2}>
  <Tx x={90} y={450} s={128}>Same homework.</Tx><Tx x={90} y={580} s={128}>Different order.</Tx><P t={9} d="M90 610Q450 640 800 600" c={K.red} w={12} />
  <Tx x={290} y={920} s={270} c={K.blue} anchor="middle">20%</Tx><Tx x={770} y={920} s={270} c={K.red} anchor="middle">63%</Tx><P t={9} d="M525 680V960" w={6} c="#8a8f99" />
  {[0, 0, 0, 0].map((s, i) => <Shape key={i} k={S4[s]} x={140 + i * 98} y={1080} s={0.46} t={9} w={5} />)}{[0, 1, 2, 3].map((s, i) => <Shape key={i} k={S4[s]} x={625 + i * 98} y={1080} s={0.46} t={9} w={5} />)}
  <Tx x={290} y={1210} s={76} c={K.blue} anchor="middle">blocks</Tx><Tx x={770} y={1210} s={76} c={K.red} anchor="middle">shuffled</Tx>
  <Tx x={90} y={1360} s={70} c="#5b6170">UNGRADED · 001</Tx></Page>;
