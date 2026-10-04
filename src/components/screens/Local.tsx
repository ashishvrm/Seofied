// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';
import LgOverlay from '@/components/overlays/Lg';

export default function LocalScreen({ $v }: { $v: Vals }) {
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
            minWidth: '0',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Local</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>How you rank across the map · Manhattan</span>
          </div>
          <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            You’re top 3 in <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.top3)}</em> of Manhattan for “
            {$t($v.lkName)}”.
          </div>
          <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '620px' }}>
            Each square is a spot on the map, about a mile apart. Green means people searching there see you in the top 3.
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.lkChips).map((t: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  onClick={t?.onClick}
                  style={{
                    border: `1px solid ${$s(t?.border)}`,
                    background: $s(t?.bg),
                    color: $s(t?.color),
                    borderRadius: '999px',
                    padding: '6px 14px',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  {$t(t?.t)}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
        {$v.bnLocal?.show ? (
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
            <span style={{ flex: '1', minWidth: '200px', fontSize: '14px', color: 'var(--ink)' }}>{$t($v.bnLocal?.txt)}</span>
            <button
              onClick={$v.bnLocal?.on}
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
              Connect {$t($v.bnLocal?.n)}
            </button>
          </div>
        ) : null}
        <div
          style={{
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Tracking settings</span>
              <span style={{ fontSize: '13px', color: 'var(--ink)' }}>{$t($v.lgSummary)}</span>
            </span>
            <button
              onClick={$v.toggleLg}
              style={{
                height: '36px',
                padding: '0 16px',
                background: 'var(--card)',
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                color: 'var(--ink)',
                font: '13px var(--sans)',
                cursor: 'pointer',
              }}
            >
              {$t($v.lgBtn)}
            </button>
          </div>
          {$v.lgOpen ? <LgOverlay $v={$v} /> : null}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
          <div
            style={{
              flex: '1.3 1 min(100%,440px)',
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Rank map · {$t($v.lgDim)}</span>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Hover a pin for details</span>
            </div>
            <div style={{ position: 'relative', height: '460px', borderRadius: '18px', overflow: 'hidden', background: 'var(--card2)' }}>
              <iframe
                src={$v.mapSrc}
                title="Local rank map"
                style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', border: '0' }}
              ></iframe>
            </div>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--muted)', justifyContent: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--good)' }}></span>Top 3
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--c4)' }}></span>4–10
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--c5)' }}></span>11–20
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--muted)' }}></span>Not in top 20
              </span>
            </div>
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Average rank by city</span>
            {$arr($v.cityRows).map((c: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '110px minmax(0,1fr) 44px 52px',
                    gap: '10px',
                    alignItems: 'center',
                    padding: '6px 0',
                    fontSize: '13px',
                  }}
                >
                  <span style={{ color: 'var(--ink)' }}>{$t(c?.n)}</span>
                  <span style={{ height: '8px', borderRadius: '999px', background: 'var(--card2)' }}>
                    <span style={{ display: 'block', height: '8px', borderRadius: '999px', width: `${$s(c?.w)}%`, background: $s(c?.c) }}></span>
                  </span>
                  <span style={{ color: 'var(--ink)', textAlign: 'right' }}>{$t(c?.r)}</span>
                  <span style={{ fontSize: '11px', color: $s(c?.dc), textAlign: 'right' }}>{$t(c?.dt)}</span>
                </div>
              </Fragment>
            ))}
            <div
              style={{
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
                background: 'var(--tint)',
                borderRadius: '14px',
                padding: '10px 12px',
                fontSize: '13px',
                lineHeight: '1.45',
                color: 'var(--ink)',
              }}
            >
              <span
                style={{
                  flex: 'none',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: 'var(--ink)',
                  color: 'var(--onink)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  font: 'italic 14px/1 var(--serif)',
                }}
              >
                s
              </span>
              <span>Houston slipped 1.8 places — Mendly launched a Houston page on Sep 14.</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div
            style={{
              flex: '1 1 min(100%,340px)',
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Directory listings</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>13</em> listings need attention.
            </div>
            <DonutChart segs={$v.listSegs} total="54" centerLabel="listings" size="150" />
            <button
              className="ph-17lefk7"
              onClick={$v.syncListings}
              style={{
                height: '40px',
                padding: '0 18px',
                background: 'var(--ink)',
                border: '0',
                borderRadius: '999px',
                color: 'var(--onink)',
                font: '500 14px var(--sans)',
                cursor: 'pointer',
              }}
            >
              Fix all listings
            </button>
          </div>
          <div
            style={{
              flex: '1.6 1 min(100%,480px)',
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Average review rating</span>
            <div style={{ font: '300 24px/1.2 var(--sans)', letterSpacing: '-0.015em', color: 'var(--ink)' }}>
              Up to <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>4.58</em> from 4.31.
            </div>
            <TrendChart
              series={$v.revSeries}
              labels={$v.months12}
              min="4.2"
              max="4.7"
              height="180"
              note="Ratings rose after you started replying to reviews in March. 9 reviews are still waiting for a reply."
            />
          </div>
        </div>
      </div>
    </>
  );
}
