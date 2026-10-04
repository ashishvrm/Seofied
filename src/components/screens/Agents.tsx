// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function AgentsScreen({ $v }: { $v: Vals }) {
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
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Agents</span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Every action is logged and reversible</span>
          </div>
          <div style={{ font: '300 48px/1.04 var(--sans)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
            5 agents working on <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.client)}.</em>
          </div>
          <div style={{ fontSize: '15px', color: 'var(--muted)', maxWidth: '640px' }}>You decide how much each one does alone: suggest, ask first, or act.</div>
        </div>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '24px',
            boxShadow: 'var(--shadow)',
            padding: '22px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warn)', flex: 'none' }}></span>Waiting for you
          </span>
          {$v.noApprovals ? <div style={{ fontSize: '14px', color: 'var(--muted)', padding: '8px 0' }}>All caught up — nothing needs approval.</div> : null}
          {$arr($v.approvals).map((p: any, $index: number) => (
            <Fragment key={$index}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0,1fr) auto',
                  gap: '16px',
                  alignItems: 'center',
                  padding: '12px 0',
                  borderTop: '1px solid var(--line)',
                }}
              >
                <span>
                  <span style={{ display: 'block', fontSize: '12px', color: 'var(--muted)' }}>{$t(p?.who)}</span>
                  <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>{$t(p?.t)}</span>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(p?.m)}</span>
                </span>
                <span style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={p?.onNo}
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
                    Decline
                  </button>
                  <button
                    onClick={p?.onYes}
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
                    Approve
                  </button>
                </span>
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '16px' }}>
          {$arr($v.agentCards).map((a: any, $index: number) => (
            <Fragment key={$index}>
              <div
                style={{
                  background: 'var(--card)',
                  borderRadius: '24px',
                  boxShadow: 'var(--shadow)',
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  opacity: $s(a?.op),
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ font: '400 19px var(--sans)', color: 'var(--ink)' }}>{$t(a?.n)}</span>
                  <button
                    onClick={a?.onToggle}
                    aria-label="Pause or resume"
                    style={{
                      width: '36px',
                      height: '22px',
                      borderRadius: '999px',
                      border: '0',
                      background: $s(a?.track),
                      position: 'relative',
                      cursor: 'pointer',
                      padding: '0',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: '3px',
                        left: `${$s(a?.knob)}px`,
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: 'var(--card)',
                        boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                      }}
                    ></span>
                  </button>
                </div>
                <div style={{ fontSize: '14px', color: 'var(--muted)', flex: '1' }}>{$t(a?.d)}</div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--muted)', borderTop: '1px solid var(--line)', paddingTop: '10px' }}>
                  <span>
                    <span style={{ display: 'block' }}>Runs</span>
                    <span style={{ color: 'var(--ink)' }}>{$t(a?.sched)}</span>
                  </span>
                  <span>
                    <span style={{ display: 'block' }}>Last run</span>
                    <span style={{ color: 'var(--ink)' }}>{$t(a?.last)}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Freedom</span>
                  {$arr(a?.modes).map((m: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        onClick={m?.onClick}
                        style={{
                          border: `1px solid ${$s(m?.border)}`,
                          background: $s(m?.bg),
                          color: $s(m?.color),
                          borderRadius: '999px',
                          padding: '4px 11px',
                          font: '12px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        {$t(m?.t)}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>
            </Fragment>
          ))}
        </div>
        <div
          style={{
            background: 'var(--card)',
            borderRadius: '24px',
            boxShadow: 'var(--shadow)',
            padding: '22px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          <span style={{ font: '500 17px/1.3 var(--sans)', letterSpacing: '-0.01em', color: 'var(--ink)', marginBottom: '6px' }}>Activity</span>
          {$arr($v.agLog).map((l: any, $index: number) => (
            <Fragment key={$index}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '120px 140px minmax(0,1fr)',
                  gap: '12px',
                  padding: '10px 0',
                  borderTop: '1px solid var(--line)',
                  fontSize: '13px',
                }}
              >
                <span style={{ color: 'var(--muted)' }}>{$t(l?.t)}</span>
                <span style={{ color: 'var(--ink)' }}>{$t(l?.who)}</span>
                <span style={{ color: 'var(--text)' }}>{$t(l?.m)}</span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
