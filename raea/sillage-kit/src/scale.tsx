/**
 * The scale (N°10): a measured ruler in the stage band, vector type above the 3D set. Bands fill in from the left
 * (each in the colour of its layer in the flacon, so a colour means the same thing in glass and on the ruler), ticks
 * carry the band limits, markers drop onto their value with a mono label. Reads as a reference frame (a save).
 *   "scale": { "min": 1, "max": 100, "y": 1080,
 *              "bands": [{ "from": 1, "to": 14, "label": "TOP", "color": "#E9CF73", "at": "bands:One" }, …],
 *              "ticks": [1, 14, 60, 100],
 *              "marks": [{ "v": 6, "label": "BERGAMOT 6", "at": "answer:Six." }, …] }
 * Everything sits between x = layout.left and layout.right, above the caption band: inside the safe area.
 */
import TOK from "../tokens.json";
import { css, C, L, TY } from "./type";
import { out3, ramp } from "./time";

export type ScaleBand = { from: number; to: number; label: string; color: string; at?: number };
export type ScaleMark = { v: number; label: string; at?: number; row?: number };
export type ScaleSpec = { min: number; max: number; y?: number; bands: ScaleBand[]; ticks?: number[]; marks?: ScaleMark[]; title?: string };

export function Scale({ t, from, to, spec }: { t: number; from: number; to: number; spec: ScaleSpec }) {
  const o = Math.min(out3(ramp(t, from, TOK.motion.textIn)), 1 - ramp(t, to - TOK.motion.textOut, TOK.motion.textOut));
  if (o <= 0.01) return null;
  const x0 = L.left, x1 = L.right, W = x1 - x0, y = spec.y ?? 1080, BAR = 18;
  const X = (v: number) => x0 + ((v - spec.min) / (spec.max - spec.min)) * W;
  const appear = (a?: number) => (a === undefined ? 1 : out3(ramp(t, a - 0.05, 0.5)));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: TOK.canvas.width, height: TOK.canvas.height, opacity: o }}>
      {/* the rail: a hairline, always there while the shot holds */}
      <div style={{ position: "absolute", left: x0, top: y + BAR / 2 - 1, width: W, height: 2, background: C.cream, opacity: 0.35 }} />
      {/* bands fill from their left edge, in the colour of their layer */}
      {spec.bands.map((b, i) => {
        const k = appear(b.at), bx = X(b.from), bw = (X(b.to) - X(b.from)) * k;
        return (
          <div key={`b${i}`}>
            <div style={{ position: "absolute", left: bx, top: y, width: Math.max(0, bw - 3), height: BAR, background: b.color, boxShadow: `0 0 22px ${b.color}66` }} />
            <div style={{ ...css(TY.label, b.color, { fontWeight: 700 }), position: "absolute", left: bx, top: y + BAR + 52, opacity: k, whiteSpace: "nowrap" }}>{b.label}</div>
          </div>
        );
      })}
      {/* ticks: the band limits in mono, under the bar */}
      {(spec.ticks ?? []).map((v, i) => (
        <div key={`t${i}`} style={{ position: "absolute", left: X(v), top: y + BAR + 6, transform: `translateX(${v === spec.max ? "-100%" : v === spec.min ? "0" : "-50%"})` }}>
          <div style={{ ...css(TY.label, C.cream, { fontWeight: 500 }), opacity: 0.85 }}>{v}</div>
        </div>
      ))}
      {/* markers: a gold needle drops onto the value, its label above (rows avoid collisions) */}
      {(spec.marks ?? []).map((m, i) => {
        const k = appear(m.at);
        if (k <= 0.01) return null;
        const row = m.row ?? 0, mx = X(m.v), lift = 70 + row * 58;
        const align = m.v >= spec.max - 8 ? "-100%" : m.v <= spec.min + 8 ? "-6px" : "-50%";
        return (
          <div key={`m${i}`} style={{ position: "absolute", left: 0, top: 0, opacity: k, transform: `translateY(${(1 - k) * -18}px)` }}>
            <div style={{ position: "absolute", left: mx - 1.5, top: y - lift + 44, width: 3, height: lift - 36, background: C.gold }} />
            <div style={{ position: "absolute", left: mx - 7, top: y - 4, width: 14, height: BAR + 8, border: `2px solid ${C.gold}`, boxSizing: "border-box" }} />
            <div style={{ ...css(TY.label, C.goldLight, { fontWeight: 700 }), position: "absolute", left: mx, top: y - lift, transform: `translateX(${align})`, whiteSpace: "nowrap" }}>{m.label}</div>
          </div>
        );
      })}
      {spec.title && <div style={{ ...css(TY.label, C.cream, { fontWeight: 500 }), position: "absolute", left: x0, top: y + BAR + 104, opacity: 0.8 }}>{spec.title}</div>}
    </div>
  );
}
