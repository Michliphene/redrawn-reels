import React from 'react';
import {hash} from './lib';
const S: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>;

/** close view of an Alsatian half-timbered wall: oak beams, plaster, one shuttered window with geraniums */
export const TimberWall = () => { const B = ({d, w = 58}: {d: string; w?: number}) => <><path d={d} stroke="#2a1a10" strokeWidth={w + 8} /><path d={d} stroke="#5a3a24" strokeWidth={w} /><path d={d} stroke="#7a5234" strokeWidth={w * 0.28} strokeDasharray="190 26 90 18" opacity={0.6} /></>;
  return <S><rect width={1080} height={1920} fill="#E3C99A" />
    {Array.from({length: 90}, (_, i) => <ellipse key={i} cx={hash(i) * 1080} cy={hash(i, 2) * 1920} rx={20 + hash(i, 3) * 90} ry={6 + hash(i, 4) * 18} fill={i % 2 ? '#d3b582' : '#eedab2'} opacity={0.5} />)}
    <B d="M0 455H1080" /><B d="M0 1140H1080" w={64} /><B d="M54 0V1920" /><B d="M1026 0V1920" /><B d="M54 455L330 1140" w={46} /><B d="M1026 455L750 1140" w={46} /><B d="M54 420L360 0" w={46} /><B d="M1026 420L720 0" w={46} /><B d="M540 455V1140" w={46} />
    <B d="M250 1140V1920" w={46} /><B d="M830 1140V1920" w={46} />
    <rect x={390} y={1470} width={300} height={400} fill="#1c2836" stroke="#2a1a10" strokeWidth={18} /><rect x={400} y={1480} width={280} height={380} fill="#F4C766" opacity={0.55} /><path d="M540 1470V1870M390 1640H690" stroke="#efe5cf" strokeWidth={14} />
    {[278, 700].map((x) => <g key={x}><rect x={x} y={1462} width={104} height={416} fill="#2F6B57" stroke="#1b3f34" strokeWidth={8} />{Array.from({length: 13}, (_, i) => <path key={i} d={`M${x + 12} ${1490 + i * 30}h80`} stroke="#1b3f34" strokeWidth={6} />)}</g>)}
    {Array.from({length: 34}, (_, i) => <circle key={i} cx={390 + hash(i, 6) * 300} cy={1850 + hash(i, 7) * 60} r={12 + hash(i, 8) * 10} fill={['#D8342B', '#EF6A5E', '#3f7a3a', '#2f6430'][i % 4]} />)}</S>; };

/** 1930: a dark city and a line of people waiting for bread */
export const BreadLine = () => <S><defs><linearGradient id="sk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2b2320" /><stop offset=".6" stopColor="#8d6a48" /><stop offset="1" stopColor="#c99b62" /></linearGradient></defs><rect width={1080} height={1920} fill="url(#sk)" />
  {[[0, 620, 170], [150, 380, 150], [285, 700, 130], [400, 520, 190], [575, 760, 120], [680, 300, 170], [835, 560, 130], [950, 430, 160]].map(([x, y, w], i) => <g key={i}><path d={`M${x} 1920V${y}H${x + w * 0.2}V${y - 60}H${x + w * 0.4}V${y - 130}H${x + w * 0.6}V${y - 60}H${x + w * 0.8}V${y}H${x + w}V1920Z`} fill={i % 2 ? '#3a2c24' : '#4a382c'} />{Array.from({length: 60}, (_, k) => hash(k, i) > 0.8 ? <rect key={k} x={x + 16 + (k % 4) * (w / 4.4)} y={y + 40 + Math.floor(k / 4) * 62} width={16} height={28} fill="#F2C46B" opacity={0.75} /> : null)}</g>)}
  <rect y={1770} width={1080} height={150} fill="#1b1411" /><rect x={820} y={1390} width={260} height={400} fill="#241a15" /><rect x={842} y={1430} width={220} height={70} fill="#EADBB8" /><text x={952} y={1482} textAnchor="middle" fontFamily="Bric" fontWeight={800} fontSize={46} fill="#241a15">BREAD</text>
  {Array.from({length: 11}, (_, i) => { const x = 40 + i * 76, h = 1 + hash(i, 5) * 0.12; return <g key={i} transform={`translate(${x} 1800) scale(${h})`} fill="#120c0a" stroke="#6b4e38" strokeWidth={2.5}><path d="M-38 0L-32 -150Q-28 -205 0 -208Q28 -205 32 -150L38 0Z" /><circle cy={-228} r={23} />{i % 3 === 1 ? <path d="M-28 -236Q0 -272 28 -236L36 -228H-28Z" /> : <path d="M-40 -238H40L24 -246Q22 -274 0 -274Q-22 -274 -24 -246Z" />}</g>; })}</S>;

/** a Paris couture salon: arched windows, curtains, chandelier, chequered floor */
export const Salon = () => <S><rect width={1080} height={1920} fill="#5e3a34" />
  {[60, 400, 740].map((x) => <g key={x}><path d={`M${x} 1250V520Q${x} 370 ${x + 140} 370Q${x + 280} 370 ${x + 280} 520V1250Z`} fill="#24324f" stroke="#D9AE57" strokeWidth={12} /><path d={`M${x + 140} 370V1250M${x} 640H${x + 280}M${x} 900H${x + 280}`} stroke="#D9AE57" strokeWidth={6} /><circle cx={x + 190} cy={520} r={26} fill="#F6E5B0" opacity={x === 740 ? 0.9 : 0} />
    <path d={`M${x - 34} 360Q${x + 60} 640 ${x - 6} 1250H${x - 50}V360ZM${x + 314} 360Q${x + 220} 640 ${x + 286} 1250H${x + 330}V360Z`} fill="#9B2335" /></g>)}
  <path d="M0 330H1080M0 312H1080M0 1262H1080" stroke="#D9AE57" strokeWidth={7} />
  <g stroke="#F0CF82" strokeWidth={6} fill="none"><path d="M540 0V150M400 210Q540 290 680 210M440 170H640L600 240H480Z" /></g>{[400, 470, 540, 610, 680].map((x, i) => <circle key={x} cx={x} cy={[196, 226, 238, 226, 196][i]} r={15} fill="#FFF2C6" />)}
  <rect y={1266} width={1080} height={654} fill="#E8D6B4" />{Array.from({length: 7}, (_, r) => { const y = (k: number) => 1266 + 654 * Math.pow(k / 7, 1.7); return Array.from({length: 24}, (_, c) => (r + c) % 2 ? null : <path key={r + '-' + c} fill="#2a1a1c" d={(() => { const X = (cc: number, yy: number) => 540 + (cc - 12) * (60 + (yy - 1266) * 0.32); return `M${X(c, y(r))} ${y(r)}L${X(c + 1, y(r))} ${y(r)}L${X(c + 1, y(r + 1))} ${y(r + 1)}L${X(c, y(r + 1))} ${y(r + 1)}Z`; })()} />); })}</S>;
