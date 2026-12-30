'use client';
import { useState } from 'react';

type Point = { day: string; value: number };
const short = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;

// One series per chart, so no legend is needed. Hover or tab to a day to read its value.
export function Chart({ title, points, unit, kind }: { title: string; points: Point[]; unit: string; kind: 'bars' | 'line' }) {
  const [active, setActive] = useState<number>();
  if (!points.length) return <div><h4 className="font-semibold">{title}</h4><p className="mt-2 text-sm text-mute">Nothing recorded yet.</p></div>;
  const W = 560, H = 160, left = 36, bottom = 20, top = 16;
  const values = points.map(p => p.value);
  // Bars start at zero. A weight line zooms on its own range.
  const min = kind === 'bars' ? 0 : Math.floor(Math.min(...values) - 1);
  const max = kind === 'bars' ? Math.max(1, ...values) : Math.ceil(Math.max(...values) + 1);
  const slot = (W - left) / points.length;
  const x = (i: number) => left + slot * i + slot / 2;
  const y = (v: number) => top + (H - top - bottom) * (1 - (v - min) / (max - min));
  const bar = Math.min(24, slot - 6);
  const shown = active ?? points.length - 1;
  return (
    <div>
      <h4 className="font-semibold">{title}</h4>
      <p className="text-sm text-mute">{short(points[shown].day)}: <b className="text-ink">{points[shown].value} {unit}</b></p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}. ${points.map(p => `${short(p.day)}: ${p.value} ${unit}`).join(', ')}`} onMouseLeave={() => setActive(undefined)}>
        {[min, max].map(v => <g key={v}><line x1={left} x2={W} y1={y(v)} y2={y(v)} className="stroke-line" /><text x={left - 6} y={y(v) + 4} textAnchor="end" fontSize="11" className="fill-mute">{v}</text></g>)}
        {kind === 'line' && <polyline points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} fill="none" strokeWidth="2" className="stroke-accent" />}
        {points.map((p, i) => <g key={p.day} tabIndex={0} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
          <rect x={x(i) - slot / 2} y={0} width={slot} height={H} fill="transparent" />
          {kind === 'line' ? <circle cx={x(i)} cy={y(p.value)} r={shown === i ? 6 : 4} className="fill-accent" />
            : p.value > 0 && <path className="fill-accent" opacity={active === undefined || active === i ? 1 : 0.55}
              d={`M${x(i) - bar / 2},${y(0)} V${y(p.value) + 4} q0,-4 4,-4 h${bar - 8} q4,0 4,4 V${y(0)} Z`} />}
        </g>)}
        {[0, points.length - 1].map((i, n) => (n === 0 || points.length > 1) && <text key={i} x={x(i)} y={H - 4} textAnchor="middle" fontSize="11" className="fill-mute">{short(points[i].day)}</text>)}
      </svg>
    </div>
  );
}
