// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function BuildScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ width: '100%', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <span
            style={{
              alignSelf: 'flex-start',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              padding: '5px 12px',
              fontSize: '12px',
              color: 'var(--ink)',
              background: 'var(--card)',
            }}
          >
            Setting up · {$t($v.buildPct)}
          </span>
          <div style={{ font: '300 52px/1.02 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Getting to know <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.obName)}</em>
          </div>
          <div style={{ height: '4px', borderRadius: '4px', background: 'var(--tint2)' }}>
            <div style={{ height: '4px', borderRadius: '4px', width: `${$s($v.build)}%`, background: 'var(--ink)' }}></div>
          </div>
          <div style={{ background: 'var(--card)', borderRadius: '24px', boxShadow: 'var(--shadow)', padding: '8px 24px' }}>
            {$arr($v.buildJobs).map((j: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '14px 0',
                    borderBottom: '1px solid var(--line)',
                    opacity: $s(j?.op),
                  }}
                >
                  <div>
                    <div style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t(j?.t)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(j?.m)}</div>
                  </div>
                  <span style={{ fontSize: '13px', color: $s(j?.color) }}>{$t(j?.state)}</span>
                </div>
              </Fragment>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <button
              className="ph-17lefk7"
              onClick={$v.goOverview}
              style={{
                display: 'flex',
                gap: '28px',
                alignItems: 'center',
                height: '50px',
                padding: '0 22px',
                background: 'var(--ink)',
                color: 'var(--onink)',
                border: '0',
                borderRadius: '999px',
                font: '500 15px var(--sans)',
                cursor: 'pointer',
              }}
            >
              <span>Take me in</span>
              <span>→</span>
            </button>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>No need to wait — data fills in as it arrives.</span>
          </div>
        </div>
      </div>
    </>
  );
}
