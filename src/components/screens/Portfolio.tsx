// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function PortfolioScreen({ $v }: { $v: Vals }) {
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
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '24px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <span
              style={{
                alignSelf: 'flex-start',
                border: '1px solid var(--line2)',
                borderRadius: '999px',
                padding: '5px 12px',
                fontSize: '12px',
                color: 'var(--ink)',
              }}
            >
              {$t($v.workspaceName)} · {$t($v.todayLabel)}
            </span>
            <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)', maxWidth: '720px' }}>
              {$t($v.greeting)} <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.needs)} clients</em> need you today.
            </div>
            <div style={{ fontSize: '15px', color: 'var(--muted)' }}>Everyone else is stable or growing. Sorted by what needs attention first.</div>
          </div>
          <button
            className="ph-17lefk7"
            onClick={$v.newClient}
            style={{
              display: 'flex',
              gap: '24px',
              alignItems: 'center',
              height: '48px',
              padding: '0 22px',
              background: 'var(--ink)',
              color: 'var(--onink)',
              border: '0',
              borderRadius: '999px',
              font: '500 14px var(--sans)',
              cursor: 'pointer',
            }}
          >
            <span>New client</span>
            <span>+</span>
          </button>
        </div>
        <div style={{ background: 'var(--card)', borderRadius: '28px', boxShadow: 'var(--shadow)', padding: '8px 12px', overflowX: 'auto' }}>
          <div style={{ minWidth: '880px' }}>
            {' '}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '14px minmax(180px,1.1fr) minmax(240px,2fr) 110px 150px 100px 60px 60px',
                gap: '16px',
                padding: '14px 16px 10px',
                fontSize: '12px',
                color: 'var(--muted)',
              }}
            >
              <div></div>
              <div>Client</div>
              <div>What’s going on</div>
              <div></div>
              <div>Visibility</div>
              <div>90 days</div>
              <div>Health</div>
              <div>AI</div>
            </div>{' '}
            {$arr($v.clientRows).map((c: any, $index: number) => (
              <Fragment key={$index}>
                {' '}
                <button
                  className="ph-dv6g73"
                  onClick={c?.onClick}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '14px minmax(180px,1.1fr) minmax(240px,2fr) 110px 150px 100px 60px 60px',
                    gap: '16px',
                    alignItems: 'center',
                    width: '100%',
                    textAlign: 'left',
                    background: 'transparent',
                    border: '0',
                    borderTop: '1px solid var(--line)',
                    borderRadius: '0',
                    color: 'var(--text)',
                    padding: '16px',
                    cursor: 'pointer',
                    font: '14px var(--sans)',
                  }}
                >
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: $s(c?.dot) }}></span>
                  <span>
                    <span style={{ display: 'block', fontSize: '16px', color: 'var(--ink)' }}>{$t(c?.name)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      {$t(c?.industry)} · {$t(c?.sites)}
                    </span>
                  </span>
                  <span style={{ fontSize: '14px', color: 'var(--text)' }}>{$t(c?.status)}</span>
                  <span
                    style={{
                      justifySelf: 'start',
                      borderRadius: '999px',
                      padding: '4px 10px',
                      fontSize: '12px',
                      background: $s(c?.tagBg),
                      color: $s(c?.tagColor),
                    }}
                  >
                    {$t(c?.tag)}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px', color: 'var(--ink)' }}>{$t(c?.vis)}</span>
                    <span style={{ borderRadius: '999px', padding: '2px 8px', fontSize: '11px', background: $s(c?.dbg), color: $s(c?.dc) }}>{$t(c?.dt)}</span>
                  </span>
                  <svg viewBox="0 0 100 28" preserveAspectRatio="none" style={{ width: '90px', height: '28px' }}>
                    <polyline
                      points={c?.spark}
                      fill="none"
                      stroke="var(--ink2)"
                      strokeWidth="1.5"
                      strokeDasharray="2 3"
                      vectorEffect="non-scaling-stroke"
                    ></polyline>
                  </svg>
                  <span style={{ color: 'var(--ink)' }}>{$t(c?.health)}</span>
                  <span style={{ color: 'var(--ink)' }}>{$t(c?.sov)}</span>
                </button>{' '}
              </Fragment>
            ))}{' '}
          </div>
        </div>
      </div>
    </>
  );
}
