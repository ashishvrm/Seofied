'use client';

import { useState } from 'react';
import { ChartNote } from './ChartNote';

export type TrendSeries = {
  name: string;
  color: string;
  data: (number | null)[];
  dash?: boolean;
  area?: boolean;
  thin?: boolean;
};

type Props = {
  series?: TrendSeries[];
  labels?: string[];
  height?: number | string;
  unit?: string;
  prefix?: string;
  invert?: boolean;
  min?: number | string;
  max?: number | string;
  forecastFrom?: number | string;
  events?: { i: number; label: string }[];
  legend?: boolean;
  note?: string;
};

/** Interactive multi-series line chart: hover crosshair with values, toggle series from the legend. */
export function TrendChart(p: Props) {
  const [hv, setHv] = useState<number | null>(null);
  const [off, setOff] = useState<Record<string, boolean>>({});

  const series = p.series || [];
  const labels = p.labels || [];
  const H = Number(p.height) || 220;
  const inv = !!p.invert;
  const unit = p.unit || '';
  const pre = p.prefix || '';
  const ff = p.forecastFrom == null ? null : Number(p.forecastFrom);
  const n = Math.max(labels.length, series[0] ? series[0].data.length : 0) || 1;
  const vis = series.filter((s) => !off[s.name]);

  const vals: number[] = [];
  vis.forEach((s) =>
    s.data.forEach((v) => {
      if (v != null) vals.push(v);
    }),
  );
  const lo = vals.length ? Math.min(...vals) : 0;
  const hi = vals.length ? Math.max(...vals) : 1;
  const pd = (hi - lo) * 0.12 || 1;
  let mn = p.min != null ? Number(p.min) : lo - pd;
  const mx = p.max != null ? Number(p.max) : hi + pd;
  if (p.min == null && lo >= 0 && mn < 0) mn = 0;

  const X = (i: number) => ((i + 0.5) / n) * 1000;
  const Yf = (v: number) => {
    const t = (v - mn) / (mx - mn || 1);
    return inv ? t : 1 - t;
  };
  const fv = (v: number | null) => {
    if (v == null) return '—';
    const a = Math.abs(v);
    const r = a >= 10000 ? Math.round(v / 1000) + 'K' : a >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.round(v * 10) / 10;
    return pre + r + unit;
  };

  const lines = vis.map((s) => {
    const pp: string[] = [];
    let f = -1;
    let l = -1;
    s.data.forEach((v, i) => {
      if (v != null) {
        pp.push(X(i).toFixed(1) + ',' + (Yf(v) * H).toFixed(1));
        if (f < 0) f = i;
        l = i;
      }
    });
    const pts = pp.join(' ');
    return {
      pts,
      color: s.color,
      dash: s.dash ? '6 5' : 'none',
      w: s.thin ? 1.5 : 2.5,
      area: s.area && pp.length ? pts + ' ' + X(l).toFixed(1) + ',' + H + ' ' + X(f).toFixed(1) + ',' + H : '0,0',
      areaOp: s.area ? 0.14 : 0,
    };
  });
  const grid = [0, 1, 2, 3, 4].map((k) => {
    const v = mn + ((mx - mn) * k) / 4;
    return { top: (Yf(v) * 100).toFixed(2), label: inv ? pre + Math.max(1, Math.round(v)) : fv(v) };
  });
  const step = Math.ceil(n / 8);
  const xl = Array.from({ length: n }, (_, i) => ((n - 1 - i) % step === 0 ? labels[i] || '' : ''));
  const has = hv != null && hv < n;
  const live = has ? vis.filter((s) => s.data[hv] != null) : [];
  const isF = has && ff != null && hv >= ff;
  const events = (p.events || []).map((e) => ({ left: (((e.i + 0.5) / n) * 100).toFixed(2), label: e.label }));
  const hvX = has ? (((hv + 0.5) / n) * 100).toFixed(2) : '0';
  const tipTx = has && hv > n * 0.55 ? 'calc(-100% - 12px)' : '12px';
  const showLegend = p.legend !== false && series.length > 1;

  return (
    <div className="sc-host">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', fontFamily: 'var(--sans,Helvetica)' }}>
        {showLegend ? (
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
                <span style={{ width: '14px', height: '0', borderTop: (s.dash ? '2px dashed ' : '2.5px solid ') + s.color }}></span>
                {s.name}
              </button>
            ))}
          </div>
        ) : null}
        <div style={{ display: 'grid', gridTemplateColumns: '44px minmax(0,1fr)', gap: '8px' }}>
          <div style={{ position: 'relative', height: `${H}px` }}>
            {grid.map((g, i) => (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  right: '0',
                  top: `${g.top}%`,
                  transform: 'translateY(-50%)',
                  fontSize: '11px',
                  color: 'var(--muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                {g.label}
              </span>
            ))}
          </div>
          <div onMouseLeave={() => setHv(null)} style={{ position: 'relative', height: `${H}px` }}>
            {ff != null ? (
              <div
                style={{
                  position: 'absolute',
                  top: '0',
                  bottom: '0',
                  right: '0',
                  left: `${((ff / n) * 100).toFixed(2)}%`,
                  background: 'var(--card2)',
                  borderRadius: '10px',
                }}
              >
                <span style={{ position: 'absolute', top: '6px', right: '8px', fontSize: '10px', color: 'var(--muted)' }}>Forecast</span>
              </div>
            ) : null}
            {grid.map((g, i) => (
              <div key={i} style={{ position: 'absolute', left: '0', right: '0', top: `${g.top}%`, height: '1px', background: 'var(--line)' }}></div>
            ))}
            {events.map((e, i) => (
              <div key={i} style={{ position: 'absolute', top: '0', bottom: '0', left: `${e.left}%`, borderLeft: '1px dashed var(--line2)' }}>
                <span
                  style={{
                    position: 'absolute',
                    bottom: '4px',
                    left: '4px',
                    fontSize: '10px',
                    lineHeight: '1.2',
                    color: 'var(--ink2)',
                    background: 'var(--card)',
                    border: '1px solid var(--line)',
                    borderRadius: '999px',
                    padding: '2px 7px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {e.label}
                </span>
              </div>
            ))}
            {lines.map((l, i) => (
              <svg
                key={i}
                viewBox={`0 0 1000 ${H}`}
                preserveAspectRatio="none"
                style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}
              >
                <polygon points={l.area} fill={l.color} opacity={l.areaOp}></polygon>
                <polyline
                  points={l.pts}
                  fill="none"
                  stroke={l.color}
                  strokeWidth={l.w}
                  strokeDasharray={l.dash}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                ></polyline>
              </svg>
            ))}
            {live.length > 0 ? (
              <>
                <div style={{ position: 'absolute', top: '0', bottom: '0', left: `${hvX}%`, width: '1px', background: 'var(--ink2)', opacity: '.5' }}></div>
                {live.map((s) => (
                  <div
                    key={s.name}
                    style={{
                      position: 'absolute',
                      left: `${hvX}%`,
                      top: `${(Yf(s.data[hv!] as number) * 100).toFixed(2)}%`,
                      width: '11px',
                      height: '11px',
                      margin: '-5.5px 0 0 -5.5px',
                      borderRadius: '50%',
                      background: 'var(--card)',
                      border: `2.5px solid ${s.color}`,
                      boxSizing: 'border-box',
                    }}
                  ></div>
                ))}
                <div
                  style={{
                    position: 'absolute',
                    top: '6px',
                    left: `${hvX}%`,
                    transform: `translateX(${tipTx})`,
                    background: 'var(--ink)',
                    color: 'var(--onink)',
                    borderRadius: '14px',
                    padding: '10px 12px',
                    minWidth: '150px',
                    boxShadow: '0 12px 28px rgba(20,28,52,.25)',
                    pointerEvents: 'none',
                    zIndex: '3',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div style={{ fontSize: '11px', opacity: '.75' }}>{has ? (labels[hv!] || '') + (isF ? ' · forecast' : '') : ''}</div>
                  {live.map((s) => (
                    <div key={s.name} style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', fontSize: '12px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.color, border: '1px solid var(--onink)' }}></span>
                        {s.name}
                      </span>
                      <span>{fv(s.data[hv!])}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
            <div style={{ position: 'absolute', inset: '0', display: 'flex' }}>
              {Array.from({ length: n }, (_, i) => (
                <div key={i} onMouseEnter={() => setHv(i)} style={{ flex: '1', height: '100%', cursor: 'crosshair' }}></div>
              ))}
            </div>
          </div>
          <div></div>
          <div style={{ display: 'flex' }}>
            {xl.map((t, i) => (
              <span key={i} style={{ flex: '1', textAlign: 'center', fontSize: '11px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <ChartNote note={p.note} />
      </div>
    </div>
  );
}
