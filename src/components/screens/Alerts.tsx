// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function AlertsScreen({ $v }: { $v: Vals }) {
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
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Alerts</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.alOpen)}</span>
          </div>
          <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            Only what’s <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>worth</em> your attention.
          </div>
          <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '640px' }}>
            Each alert comes with a likely cause and a link to the fix. Resolve it and Seofied keeps watching.
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start' }}>
          <div style={{ flex: '1.6 1 min(100%,520px)', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '6px', padding: '0 4px' }}>
              {$arr($v.alFilters).map((t: any, $index: number) => (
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
            {$arr($v.alRows).map((a: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    background: 'var(--card)',
                    borderRadius: '22px',
                    boxShadow: 'var(--shadow)',
                    padding: '20px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    opacity: $s(a?.op),
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ borderRadius: '999px', padding: '2px 10px', fontSize: '12px', background: $s(a?.sbg), color: $s(a?.sc) }}>{$t(a?.sev)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(a?.time)}</span>
                  </div>
                  <div style={{ font: '400 18px/1.25 var(--sans)', color: 'var(--ink)' }}>{$t(a?.t)}</div>
                  <div style={{ fontSize: '14px', color: 'var(--muted)' }}>{$t(a?.m)}</div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={a?.onGo}
                      style={{
                        height: '36px',
                        padding: '0 16px',
                        background: 'var(--ink)',
                        border: '0',
                        borderRadius: '999px',
                        color: 'var(--onink)',
                        font: '13px var(--sans)',
                        cursor: 'pointer',
                      }}
                    >
                      {$t(a?.b)}
                    </button>
                    <button
                      onClick={a?.onRes}
                      style={{
                        height: '36px',
                        padding: '0 14px',
                        background: 'var(--card)',
                        border: '1px solid var(--line2)',
                        borderRadius: '999px',
                        color: 'var(--ink)',
                        font: '13px var(--sans)',
                        cursor: 'pointer',
                      }}
                    >
                      {$t(a?.rl)}
                    </button>
                    <button
                      onClick={a?.onSnooze}
                      style={{
                        height: '36px',
                        padding: '0 12px',
                        background: 'transparent',
                        border: '0',
                        color: 'var(--ink2)',
                        font: '13px var(--sans)',
                        cursor: 'pointer',
                      }}
                    >
                      Snooze a week
                    </button>
                  </div>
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
              padding: '24px 26px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>Tell me when…</span>
            <div style={{ display: 'flex', gap: '6px', padding: '4px 4px 4px 14px', border: '1px solid var(--line2)', borderRadius: '999px' }}>
              <input
                value={$val($v.newRule)}
                onChange={$v.onNewRule}
                onKeyDown={$v.onRuleKey}
                placeholder="e.g. Carewell ranks above us for therapy"
                style={{
                  flex: '1',
                  minWidth: '0',
                  height: '36px',
                  border: '0',
                  background: 'transparent',
                  color: 'var(--text)',
                  font: '14px var(--sans)',
                  outline: 'none',
                }}
              />
              <button
                onClick={$v.addRule}
                style={{
                  height: '36px',
                  padding: '0 14px',
                  background: 'var(--ink)',
                  border: '0',
                  borderRadius: '999px',
                  color: 'var(--onink)',
                  font: '13px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                Add
              </button>
            </div>
            {$arr($v.ruleRows).map((r: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0,1fr) auto',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <span>
                    <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(r?.t)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(r?.ch)}</span>
                  </span>
                  <button
                    onClick={r?.onClick}
                    aria-label="Toggle rule"
                    style={{
                      width: '36px',
                      height: '22px',
                      borderRadius: '999px',
                      border: '0',
                      background: $s(r?.track),
                      position: 'relative',
                      cursor: 'pointer',
                      padding: '0',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: '3px',
                        left: `${$s(r?.knob)}px`,
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: 'var(--card)',
                        boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                      }}
                    ></span>
                  </button>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
