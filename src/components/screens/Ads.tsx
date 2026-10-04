// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function AdsScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div
            style={{
              flex: '1.4 1 min(100%,480px)',
              minWidth: '0',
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
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Ads</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Paid search on your keywords · estimates</span>
            </div>
            <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              You could save <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>$18K a month.</em>
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '560px' }}>
              You pay for 42 keywords where you already rank top 3 for free. Pausing ads on the 18 where you’re #1 barely changes traffic.
            </div>
          </div>
          <div
            style={{
              flex: '1 1 min(100%,320px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '28px',
              boxShadow: 'var(--shadow)',
              padding: '28px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Competitor spend / month</span>
            {$arr($v.spendRows).map((s: any, $index: number) => (
              <Fragment key={$index}>
                <div style={{ display: 'grid', gridTemplateColumns: '130px minmax(0,1fr) 56px', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
                  <span style={{ color: 'var(--ink)' }}>{$t(s?.d)}</span>
                  <span style={{ height: '10px', borderRadius: '999px', background: 'var(--card2)' }}>
                    <span style={{ display: 'block', height: '10px', borderRadius: '999px', width: `${$s(s?.w)}%`, background: 'var(--ink2)' }}></span>
                  </span>
                  <span style={{ textAlign: 'right', color: 'var(--ink)' }}>{$t(s?.v)}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        {$v.bnAds?.show ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              flexWrap: 'wrap',
              background: 'var(--tint)',
              borderRadius: '20px',
              padding: '14px 18px',
            }}
          >
            <span
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                background: 'var(--card)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                color: 'var(--ink)',
                flex: 'none',
              }}
            >
              +
            </span>
            <span style={{ flex: '1', minWidth: '200px', fontSize: '14px', color: 'var(--ink)' }}>{$t($v.bnAds?.txt)}</span>
            <button
              onClick={$v.bnAds?.on}
              style={{
                height: '38px',
                padding: '0 16px',
                background: 'var(--ink)',
                border: '0',
                borderRadius: '999px',
                color: 'var(--onink)',
                font: '13px var(--sans)',
                cursor: 'pointer',
              }}
            >
              Connect {$t($v.bnAds?.n)}
            </button>
          </div>
        ) : null}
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Monthly ad spend · estimated</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              Carewell spends <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>2.7×</em> what you do.
            </div>
            <TrendChart series={$v.adsTrend} labels={$v.months12} prefix="$" unit="K" height="200" />
          </div>
          <div
            style={{
              flex: '1 1 min(100%,320px)',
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Where your clicks come from</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>92%</em> are free.
            </div>
            <DonutChart segs={$v.paidSegs} total="450K" centerLabel="clicks / month" unit="K" size="160" />
          </div>
        </div>
        <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 12px', overflowX: 'auto' }}>
          <div style={{ minWidth: '760px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(180px,1.4fr) 80px 150px 80px minmax(200px,1.4fr)',
                gap: '14px',
                padding: '14px 16px 8px',
                fontSize: '12px',
                color: 'var(--muted)',
              }}
            >
              <div>Keyword</div>
              <div>Cost/click</div>
              <div>Who advertises</div>
              <div>You (free)</div>
              <div>Suggestion</div>
            </div>
            {$arr($v.paidRows).map((p: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(180px,1.4fr) 80px 150px 80px minmax(200px,1.4fr)',
                    gap: '14px',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <span style={{ fontSize: '14px', color: 'var(--ink)' }}>{$t(p?.k)}</span>
                  <span>{$t(p?.cpc)}</span>
                  <span style={{ display: 'flex', gap: '4px' }} title="carewell · mendly · vitapath · brightline">
                    {$arr(p?.dots).map((d: any, $index: number) => (
                      <Fragment key={$index}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: $s(d?.bg) }}></span>
                      </Fragment>
                    ))}
                  </span>
                  <span style={{ color: 'var(--ink)' }}>{$t(p?.org)}</span>
                  <span>
                    {p?.hasNote ? (
                      <span style={{ borderRadius: '999px', padding: '3px 10px', fontSize: '12px', background: $s(p?.nbg), color: $s(p?.nc) }}>
                        {$t(p?.note)}
                      </span>
                    ) : null}
                  </span>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <div style={{ padding: '8px 8px 0', font: '300 26px var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>
          Ads they’re <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>running</em>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '16px' }}>
          {$arr($v.adRows).map((a: any, $index: number) => (
            <Fragment key={$index}>
              <div
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--muted)' }}>
                  <span>Sponsored · {$t(a?.d)}</span>
                  <span>{$t(a?.since)}</span>
                </div>
                <div style={{ fontSize: '17px', color: 'var(--ink2)' }}>{$t(a?.h)}</div>
                <div style={{ fontSize: '14px', color: 'var(--text)' }}>{$t(a?.b)}</div>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
