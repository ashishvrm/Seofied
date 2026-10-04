'use client';

import { useState } from 'react';
import { ChartNote } from './ChartNote';

export type DonutSeg = { label: string; v: number; color: string };

type Props = {
  segs?: DonutSeg[];
  size?: number | string;
  centerLabel?: string;
  total?: string;
  unit?: string;
  hideValues?: boolean | string;
  note?: string;
};

const fmt = (v: number) => (v >= 10000 ? Math.round(v / 1000) + 'K' : v >= 1000 ? Math.round(v / 100) / 10 + 'K' : String(v));

/** Donut breakdown: hover a slice or its legend row to highlight it and show its share in the centre. */
export function DonutChart(p: Props) {
  const [hv, setHv] = useState<number | null>(null);
  const segs = p.segs || [];
  const C = 2 * Math.PI * 40;
  const tot = segs.reduce((a, s) => a + s.v, 0) || 1;
  const size = Number(p.size) || 170;
  // The prototype passes hide-values="{{ true }}" or the literal string "true".
  const hideValues = p.hideValues === true || p.hideValues === 'true';

  // Each slice starts where the previous ones end.
  const starts = segs.map((_, i) => segs.slice(0, i).reduce((a, x) => a + x.v / tot, 0));
  const arcs = segs.map((s, i) => ({
    dash: Math.max((s.v / tot) * C - 1.2, 0.01).toFixed(2) + ' ' + C.toFixed(2),
    ofs: (-starts[i] * C).toFixed(2),
    color: s.color,
    sw: hv === i ? 16 : 11,
    op: hv != null && hv !== i ? 0.3 : 1,
  }));
  const h = hv != null ? segs[hv] : null;
  const cv = h ? Math.round((h.v / tot) * 100) + '%' : p.total || fmt(tot) + (p.unit || '');
  const cl = h ? h.label : p.centerLabel || 'Total';

  return (
    <div className="sc-host">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%', fontFamily: 'var(--sans,Helvetica)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: `${size}px`, height: `${size}px`, flex: 'none', margin: '0 auto' }}>
            <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' }}>
              <circle cx="50" cy="50" r="40" fill="none" stroke="var(--card2)" strokeWidth="11"></circle>
            </svg>
            {arcs.map((a, i) => (
              <svg
                key={i}
                viewBox="0 0 100 100"
                style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}
              >
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={a.color}
                  strokeWidth={a.sw}
                  strokeDasharray={a.dash}
                  strokeDashoffset={a.ofs}
                  transform="rotate(-90 50 50)"
                  opacity={a.op}
                  onMouseEnter={() => setHv(i)}
                  onMouseLeave={() => setHv(null)}
                  style={{ pointerEvents: 'stroke', cursor: 'pointer', transition: 'stroke-width .15s,opacity .15s' }}
                ></circle>
              </svg>
            ))}
            <div
              style={{
                position: 'absolute',
                inset: '22%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <span style={{ font: '300 26px/1 var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>{cv}</span>
              <span style={{ fontSize: '11px', lineHeight: '1.25', color: 'var(--muted)', marginTop: '4px' }}>{cl}</span>
            </div>
          </div>
          <div style={{ flex: '1 1 150px', minWidth: '140px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {segs.map((s, i) => (
              <div
                key={i}
                onMouseEnter={() => setHv(i)}
                onMouseLeave={() => setHv(null)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '10px minmax(0,1fr) auto auto',
                  gap: '10px',
                  alignItems: 'center',
                  padding: '6px 8px',
                  borderRadius: '10px',
                  background: hv === i ? 'var(--card2)' : 'transparent',
                  fontSize: '13px',
                  cursor: 'default',
                }}
              >
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: s.color }}></span>
                <span style={{ color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.label}</span>
                <span style={{ color: 'var(--muted)', fontSize: '12px' }}>{hideValues ? '' : fmt(s.v) + (p.unit || '')}</span>
                <span style={{ color: 'var(--ink)', minWidth: '34px', textAlign: 'right' }}>{Math.round((s.v / tot) * 100) + '%'}</span>
              </div>
            ))}
          </div>
        </div>
        <ChartNote note={p.note} />
      </div>
    </div>
  );
}
