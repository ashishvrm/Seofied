'use client';

import { useState } from 'react';
import { ChartNote } from './ChartNote';

export type RadarSeries = { name: string; color: string; data: number[]; dash?: boolean };

type Props = {
  axes?: string[];
  series?: RadarSeries[];
  max?: number | string;
  size?: number | string;
  note?: string;
};

/** Radar comparison: hover an axis label to compare series side by side, click a legend name to hide it. */
export function RadarChart(p: Props) {
  const [hv, setHv] = useState<number | null>(null);
  const [off, setOff] = useState<Record<string, boolean>>({});

  const axes = p.axes || [];
  const series = p.series || [];
  const n = axes.length || 1;
  const mx = Number(p.max) || 100;
  const R = 34;
  const pt = (i: number, v: number) => {
    const a = ((-90 + (i * 360) / n) * Math.PI) / 180;
    const r = (R * Math.max(0, Math.min(v, mx))) / mx;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  };
  const ring = (f: number) =>
    axes
      .map((_, i) => pt(i, mx * f))
      .map((q, j) => (j ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2))
      .join(' ') + ' Z';
  const vis = series.filter((s) => !off[s.name]);
  const gridD = [0.25, 0.5, 0.75, 1].map(ring).join(' ');
  const spokes = axes
    .map((_, i) => {
      const q = pt(i, mx);
      return 'M50 50 L' + q[0].toFixed(2) + ' ' + q[1].toFixed(2);
    })
    .join(' ');
  const rows = vis.map((s) => {
    const v = Math.round(hv != null ? s.data[hv] : s.data.reduce((a, b) => a + b, 0) / n);
    return { name: s.name, color: s.color, v: mx === 100 ? String(v) : v + '%', w: Math.min(100, (v / mx) * 100).toFixed(0) };
  });
  const detailTitle = hv != null ? axes[hv] + (mx === 100 ? ' · score out of 100' : '') : 'Overall · average of all areas';
  const max = Number(p.size) || 340;

  return (
    <div className="sc-host">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', fontFamily: 'var(--sans,Helvetica)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {series.map((s) => (
            <button
              key={s.name}
              className="ph-dv6g73"
              onClick={() => setOff((q) => ({ ...q, [s.name]: !q[s.name] }))}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid var(--line2)',
                background: 'var(--card)',
                borderRadius: '999px',
                padding: '4px 12px 4px 10px',
                font: '12px var(--sans)',
                color: 'var(--ink)',
                cursor: 'pointer',
                opacity: off[s.name] ? 0.4 : 1,
              }}
            >
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: s.color }}></span>
              {s.name}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: `${max}px`, aspectRatio: '1', margin: '0 auto' }}>
            <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
              <path d={gridD} fill="none" stroke="var(--line2)" strokeWidth="0.35"></path>
              <path d={spokes} fill="none" stroke="var(--line2)" strokeWidth="0.35"></path>
            </svg>
            {vis.map((s, si) => (
              <svg
                key={s.name}
                viewBox="0 0 100 100"
                style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}
              >
                <polygon
                  points={s.data
                    .map((v, i) =>
                      pt(i, v)
                        .map((x) => x.toFixed(2))
                        .join(','),
                    )
                    .join(' ')}
                  fill={s.color}
                  fillOpacity={si === 0 ? 0.2 : 0.07}
                  stroke={s.color}
                  strokeWidth="0.9"
                  strokeDasharray={s.dash ? '2 1.5' : 'none'}
                  strokeLinejoin="round"
                ></polygon>
              </svg>
            ))}
            {vis.flatMap((s) =>
              s.data.map((v, i) => {
                const q = pt(i, v);
                const sz = hv === i ? 12 : 7;
                return (
                  <div
                    key={s.name + i}
                    style={{
                      position: 'absolute',
                      left: `${q[0].toFixed(2)}%`,
                      top: `${q[1].toFixed(2)}%`,
                      width: `${sz}px`,
                      height: `${sz}px`,
                      transform: 'translate(-50%,-50%)',
                      borderRadius: '50%',
                      background: 'var(--card)',
                      border: `2px solid ${s.color}`,
                      boxSizing: 'border-box',
                      transition: 'width .15s,height .15s',
                    }}
                  ></div>
                );
              }),
            )}
            {axes.map((a, i) => {
              const g = ((-90 + (i * 360) / n) * Math.PI) / 180;
              const r = R + 12;
              const on = () => setHv(i);
              return (
                <button
                  key={a}
                  onMouseEnter={on}
                  onMouseLeave={() => setHv(null)}
                  onClick={on}
                  style={{
                    position: 'absolute',
                    left: `${(50 + r * Math.cos(g)).toFixed(2)}%`,
                    top: `${(50 + r * Math.sin(g)).toFixed(2)}%`,
                    transform: 'translate(-50%,-50%)',
                    background: hv === i ? 'var(--ink)' : 'var(--card)',
                    color: hv === i ? 'var(--onink)' : 'var(--ink)',
                    border: '1px solid var(--line)',
                    borderRadius: '999px',
                    padding: '3px 9px',
                    font: '11px var(--sans)',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow)',
                  }}
                >
                  {a}
                </button>
              );
            })}
          </div>
          <div style={{ flex: '1 1 160px', minWidth: '150px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{detailTitle}</div>
            {rows.map((r) => (
              <div key={r.name} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--ink)' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: r.color }}></span>
                    {r.name}
                  </span>
                  <span style={{ color: 'var(--ink)' }}>{r.v}</span>
                </div>
                <div style={{ height: '6px', borderRadius: '999px', background: 'var(--card2)' }}>
                  <div style={{ height: '6px', borderRadius: '999px', width: `${r.w}%`, background: r.color }}></div>
                </div>
              </div>
            ))}
            <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Hover an axis to compare. Click a name to hide it.</div>
          </div>
        </div>
        <ChartNote note={p.note} />
      </div>
    </div>
  );
}
