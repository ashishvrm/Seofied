// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { RadarChart, TrendChart } from '@/components/charts';

export default function CompetitorsScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '32px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Competitors</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>4 watched · checked daily</span>
          </div>
          <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Carewell is <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>1.4 points</em> ahead — and slowing.
          </div>
          <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '640px' }}>
            You’re growing faster than everyone but Mendly. Pick a competitor to compare head to head.
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: '16px' }}>
          {$arr($v.compCards).map((c: any, $index: number) => (
            <Fragment key={$index}>
              <div
                onClick={c?.onClick}
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  cursor: 'pointer',
                  outline: `2px solid ${$s(c?.outline)}`,
                  outlineOffset: '-2px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '17px', color: 'var(--ink)' }}>{$t(c?.d)}</span>
                  <button
                    onClick={c?.onWatch}
                    style={{
                      border: '1px solid var(--line2)',
                      background: $s(c?.watchBg),
                      borderRadius: '999px',
                      padding: '3px 10px',
                      font: '12px var(--sans)',
                      color: 'var(--ink)',
                      cursor: 'pointer',
                    }}
                  >
                    {$t(c?.watch)}
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                  <span style={{ font: '300 40px/1 var(--sans)', color: 'var(--ink)' }}>{$t(c?.vis)}</span>
                  <span style={{ borderRadius: '999px', padding: '2px 8px', fontSize: '12px', background: $s(c?.dbg), color: $s(c?.dc) }}>{$t(c?.dt)}</span>
                </div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--muted)' }}>
                  <span>{$t(c?.kw)} on page one</span>
                  <span>{$t(c?.sov)} in AI</span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text)', borderTop: '1px solid var(--line)', paddingTop: '10px' }}>{$t(c?.note)}</div>
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div
            style={{
              flex: '1.6 1 min(100%,520px)',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              minWidth: '0',
            }}
          >
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Visibility · 12 months</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              The gap to Carewell went from 12 points to <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>1.4.</em>
            </div>
            <TrendChart series={$v.compTrend} labels={$v.months12} unit="%" height="220" />
          </div>
          <div
            style={{
              flex: '1 1 min(100%,360px)',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              minWidth: '0',
            }}
          >
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Head to head</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>Where you win and lose</div>
            <RadarChart axes={$v.radarAxes} series={$v.compRadar} size="280" />
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
          <div
            style={{
              flex: '1.6 1 min(100%,520px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ font: '300 26px var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>
                You vs. <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.c2?.d)}</em>
              </div>
              <div style={{ display: 'flex', gap: '14px', fontSize: '12px', color: 'var(--muted)' }}>
                <span style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--ink)' }}></span>You
                </span>
                <span style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--tint2)' }}></span>Them
                </span>
              </div>
            </div>
            {$arr($v.H2H).map((h: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '140px minmax(0,1fr) 80px',
                    gap: '14px',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t(h?.m)}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ height: '8px', borderRadius: '999px', width: `${$s(h?.yw)}%`, background: 'var(--ink)' }}></span>
                      <span style={{ fontSize: '12px', color: 'var(--ink)' }}>{$t(h?.you)}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ height: '8px', borderRadius: '999px', width: `${$s(h?.tw)}%`, background: 'var(--tint2)' }}></span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(h?.them)}</span>
                    </span>
                  </span>
                  <span style={{ fontSize: '12px', color: $s(h?.lc), textAlign: 'right' }}>{$t(h?.lead)}</span>
                </div>
              </Fragment>
            ))}
          </div>
          <div
            style={{
              flex: '1 1 min(100%,320px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)', marginBottom: '6px' }}>Recent moves</span>
            {$arr($v.moves).map((m: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{ display: 'grid', gridTemplateColumns: '52px minmax(0,1fr)', gap: '10px', padding: '10px 0', borderBottom: '1px solid var(--line)' }}
                >
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(m?.d)}</span>
                  <span>
                    <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(m?.who)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(m?.t)}</span>
                  </span>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
