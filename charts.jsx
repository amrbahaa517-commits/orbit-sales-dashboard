import { useEffect, useRef, useState } from "react";

// Charts are plain SVG/CSS on purpose: no chart library, so the bundle stays small.

export function AreaChart({ points, format }) {
  const [hover, setHover] = useState(null);
  const box = useRef(null);
  const [W, setW] = useState(640);
  // Draw at the real pixel width so text and strokes keep their size on any screen.
  useEffect(() => {
    const el = box.current;
    const ro = new ResizeObserver(() => setW(Math.max(260, Math.round(el.clientWidth))));
    ro.observe(el);
    setW(Math.max(260, Math.round(el.clientWidth)));
    return () => ro.disconnect();
  }, []);
  const H = W < 480 ? 210 : 260, pad = { l: 46, r: 14, t: 14, b: 28 };
  const max = Math.max(1, ...points.map((p) => p.y)) * 1.12;
  const x = (i) => pad.l + (points.length < 2 ? 0 : (i / (points.length - 1)) * (W - pad.l - pad.r));
  const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.y).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)} ${H - pad.b} L${x(0).toFixed(1)} ${H - pad.b} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max / 1.12);
  const labelEvery = Math.ceil(points.length / (W < 480 ? 4 : 7));

  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (points.length - 1));
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  }
  const h = hover != null ? points[hover] : null;

  return (
    <div className="chart" ref={box}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Revenue over time" onMouseMove={move} onMouseLeave={() => setHover(null)} onTouchMove={(e) => move(e.touches[0])}>
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#34d3b6" stopOpacity=".38" />
            <stop offset="1" stopColor="#34d3b6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="gl" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="axis">{format(t, true)}</text>
          </g>
        ))}
        <path d={area} fill="url(#ag)" />
        <path d={line} className="line" />
        {points.map((p, i) => i % labelEvery === 0 && (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === points.length - 1 ? "end" : i === 0 ? "start" : "middle"} className="axis">{p.label}</text>
        ))}
        {h && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} className="cross" />
            <circle cx={x(hover)} cy={y(h.y)} r="5" className="dot" />
          </g>
        )}
      </svg>
      {h && (
        <div className="tip" style={{ left: Math.min(Math.max(x(hover), 70), W - 70) }}>
          <b>{format(h.y)}</b><span>{h.full}</span>
        </div>
      )}
    </div>
  );
}

const COLORS = ["#34d3b6", "#f5b544", "#7c8cff", "#ff7a8a", "#9be15d"];

export function Bars({ rows, format }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="bars">
      {rows.map((r, i) => (
        <li key={r.name}>
          <div className="bar-top"><span>{r.name}</span><b>{format(r.value)}</b></div>
          <div className="bar-track"><i style={{ width: `${(r.value / max) * 100}%`, background: COLORS[i % COLORS.length] }} /></div>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ rows, format }) {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  const R = 52, C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" role="img" aria-label="Revenue by region">
        <circle cx="70" cy="70" r={R} className="donut-bg" />
        {rows.map((r, i) => {
          const len = (r.value / total) * C;
          const el = (
            <circle key={r.name} cx="70" cy="70" r={R} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="16"
              strokeDasharray={`${Math.max(len - 2, 0)} ${C - Math.max(len - 2, 0)}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />
          );
          offset += len;
          return el;
        })}
        <text x="70" y="66" textAnchor="middle" className="donut-n">{format(total, true)}</text>
        <text x="70" y="84" textAnchor="middle" className="donut-l">total</text>
      </svg>
      <ul className="legend">
        {rows.map((r, i) => (
          <li key={r.name}><i style={{ background: COLORS[i % COLORS.length] }} /><span>{r.name}</span><b>{Math.round((r.value / total) * 100)}%</b></li>
        ))}
      </ul>
    </div>
  );
}
