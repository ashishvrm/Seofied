// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';
import { DonutChart, TrendChart } from '@/components/charts';

export default function PagesScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1280px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          <div
            style={{
              flex: '1.4 1 min(100%,480px)',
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
              <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Pages</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>48,211 pages · 3 sites · updated daily</span>
            </div>
            <div style={{ font: '300 44px/1.05 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              Your top 8 pages bring <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>46%</em> of visits.
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '620px' }}>
              Three are slipping. Seofied spots ageing content before it falls off page one, and tells you whether to fix or refresh.
            </div>
          </div>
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
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Visits by section</span>
            <DonutChart segs={$v.secSegs} total="412K" centerLabel="visits / month" unit="K" size="150" />
          </div>
        </div>
        {$v.bnPages?.show ? (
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
            <span style={{ flex: '1', minWidth: '200px', fontSize: '14px', color: 'var(--ink)' }}>{$t($v.bnPages?.txt)}</span>
            <button
              onClick={$v.bnPages?.on}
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
              Connect {$t($v.bnPages?.n)}
            </button>
          </div>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
          <div
            style={{
              flex: '1.5 1 min(100%,560px)',
              minWidth: '0',
              background: 'var(--card)',
              borderRadius: '24px',
              boxShadow: 'var(--shadow)',
              padding: '8px 12px',
              overflowX: 'auto',
            }}
          >
            <div style={{ padding: '14px 16px' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {$arr($v.pgFilters).map((t: any, $index: number) => (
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
            <div style={{ minWidth: '700px' }}>
              {' '}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(200px,1.6fr) 90px 90px 90px 80px 70px 100px',
                  gap: '14px',
                  padding: '6px 16px 8px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <div>Page</div>
                <div>Visits/mo</div>
                <div>90 days</div>
                <div>Trend</div>
                <div>Keywords</div>
                <div>AI cites</div>
                <div>Status</div>
              </div>{' '}
              {$arr($v.pgRows).map((r: any, $index: number) => (
                <Fragment key={$index}>
                  {' '}
                  <button
                    className="ph-dv6g73"
                    onClick={r?.onClick}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(200px,1.6fr) 90px 90px 90px 80px 70px 100px',
                      gap: '14px',
                      alignItems: 'center',
                      width: '100%',
                      textAlign: 'left',
                      background: $s(r?.bg),
                      border: '0',
                      borderTop: '1px solid var(--line)',
                      borderRadius: '12px',
                      color: 'var(--text)',
                      padding: '12px 16px',
                      cursor: 'pointer',
                      font: '14px var(--sans)',
                    }}
                  >
                    <span style={{ minWidth: '0' }}>
                      <span style={{ display: 'block', color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {$t(r?.u)}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(r?.sec)}</span>
                    </span>
                    <span style={{ color: 'var(--ink)' }}>{$t(r?.v)}</span>
                    <span
                      style={{ justifySelf: 'start', borderRadius: '999px', padding: '2px 8px', fontSize: '12px', background: $s(r?.dbg), color: $s(r?.dc) }}
                    >
                      {$t(r?.dt)}
                    </span>
                    <svg viewBox="0 0 100 28" preserveAspectRatio="none" style={{ width: '80px', height: '24px' }}>
                      <polyline points={r?.spark} fill="none" stroke={r?.sc} strokeWidth="1.8" vectorEffect="non-scaling-stroke"></polyline>
                    </svg>
                    <span>{$t(r?.kw)}</span>
                    <span>{$t(r?.ai)}</span>
                    <span
                      style={{
                        justifySelf: 'start',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        borderRadius: '999px',
                        padding: '3px 10px 3px 8px',
                        fontSize: '12px',
                        background: $s(r?.sbg),
                        color: 'var(--ink)',
                      }}
                    >
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s(r?.sc) }}></span>
                      {$t(r?.s)}
                    </span>
                  </button>{' '}
                </Fragment>
              ))}{' '}
            </div>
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
              position: 'sticky',
              top: '0',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Selected page</span>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  borderRadius: '999px',
                  padding: '3px 10px 3px 8px',
                  fontSize: '12px',
                  background: $s($v.pgD?.sbg),
                  color: 'var(--ink)',
                }}
              >
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: $s($v.pgD?.sc) }}></span>
                {$t($v.pgD?.s)}
              </span>
            </div>
            <div style={{ font: '300 24px/1.15 var(--sans)', color: 'var(--ink)', wordBreak: 'break-word' }}>{$t($v.pgD?.u)}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
              <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Visits/mo</div>
                <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>{$t($v.pgD?.v)}</div>
              </div>
              <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Keywords</div>
                <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>{$t($v.pgD?.kw)}</div>
              </div>
              <div style={{ background: 'var(--card2)', borderRadius: '14px', padding: '10px 12px' }}>
                <div style={{ fontSize: '11px', color: 'var(--muted)' }}>AI cites</div>
                <div style={{ font: '300 22px var(--sans)', color: 'var(--ink)' }}>{$t($v.pgD?.ai)}</div>
              </div>
            </div>
            <TrendChart series={$v.pgSeries} labels={$v.weeks} height="160" />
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
              <span>{$t($v.pgD?.note)}</span>
            </div>
            <button
              onClick={$v.pgAct}
              style={{
                alignSelf: 'flex-start',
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
              {$t($v.pgD?.action)}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
