// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function ShOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeSh} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
      <div
        style={{
          position: 'fixed',
          top: '5vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(780px,calc(100% - 32px))',
          maxHeight: '90vh',
          overflow: 'auto',
          background: 'var(--card)',
          borderRadius: '28px',
          boxShadow: '0 30px 80px rgba(20,28,52,.25)',
          zIndex: '61',
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div>
            <div style={{ font: '300 30px/1.1 var(--sans)', letterSpacing: '-0.02em', color: 'var(--ink)' }}>
              Share <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.client)}</em>
            </div>
            <div style={{ fontSize: '14px', color: 'var(--muted)', marginTop: '4px' }}>
              Invite teammates or client stakeholders. What they see depends on their role.
            </div>
          </div>
          <button
            onClick={$v.closeSh}
            aria-label="Close"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'var(--tint)',
              border: '0',
              color: 'var(--ink)',
              fontSize: '18px',
              cursor: 'pointer',
              flex: 'none',
            }}
          >
            ×
          </button>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            value={$val($v.shEmail)}
            onChange={$v.onShEmail}
            placeholder="name@company.com"
            style={{
              flex: '1',
              minWidth: '0',
              height: '44px',
              padding: '0 16px',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              background: 'var(--card)',
              color: 'var(--text)',
              font: '14px var(--sans)',
            }}
          />
          <select
            value={$val($v.shRole)}
            onChange={$v.onShRole}
            style={{
              height: '44px',
              padding: '0 14px',
              border: '1px solid var(--line2)',
              borderRadius: '999px',
              background: 'var(--card)',
              color: 'var(--ink)',
              font: '14px var(--sans)',
            }}
          >
            <option>Client viewer</option>
            <option>Analyst</option>
            <option>Strategist</option>
            <option>Admin</option>
          </select>
          <button
            className="ph-17lefk7"
            onClick={$v.shInvite}
            style={{
              height: '40px',
              padding: '0 18px',
              background: 'var(--ink)',
              border: '0',
              borderRadius: '999px',
              color: 'var(--onink)',
              font: '500 14px var(--sans)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Invite
          </button>
        </div>
        <div style={{ background: 'var(--card2)', borderRadius: '18px', padding: '14px 16px', overflowX: 'auto' }}>
          <div style={{ minWidth: '520px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(170px,1.4fr) repeat(4,minmax(80px,1fr))',
                gap: '6px',
                fontSize: '12px',
                color: 'var(--muted)',
                paddingBottom: '6px',
              }}
            >
              <span>What each role can do</span>
              {$arr($v.roleCols).map((r: any, $index: number) => (
                <Fragment key={$index}>
                  <span style={{ textAlign: 'center', borderRadius: '8px', padding: '4px', background: $s(r?.bg), color: 'var(--ink)' }}>{$t(r?.r)}</span>
                </Fragment>
              ))}
            </div>
            {$arr($v.roleMx).map((m: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(170px,1.4fr) repeat(4,minmax(80px,1fr))',
                    gap: '6px',
                    fontSize: '13px',
                    padding: '6px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <span style={{ color: 'var(--ink)' }}>{$t(m?.m)}</span>
                  {$arr(m?.cells).map((c: any, $index: number) => (
                    <Fragment key={$index}>
                      <span style={{ textAlign: 'center', borderRadius: '8px', padding: '3px', background: $s(c?.bg), color: $s(c?.c) }}>{$t(c?.v)}</span>
                    </Fragment>
                  ))}
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>People with access</span>
          {$arr($v.shRows).map((p: any, $index: number) => (
            <Fragment key={$index}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '34px minmax(0,1fr) 150px 40px',
                  gap: '12px',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <span
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--tint)',
                    color: 'var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                  }}
                >
                  {$t(p?.ini)}
                </span>
                <span style={{ minWidth: '0' }}>
                  <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink)' }}>{$t(p?.n)}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--muted)' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: $s(p?.sc) }}></span>
                    {$t(p?.s)} · {$t(p?.e)}
                  </span>
                </span>
                <select
                  value={$val(p?.role)}
                  onChange={p?.onRole}
                  style={{
                    height: '34px',
                    padding: '0 10px',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    background: 'var(--card)',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                  }}
                >
                  <option>Client viewer</option>
                  <option>Analyst</option>
                  <option>Strategist</option>
                  <option>Admin</option>
                </select>
                <button
                  onClick={p?.onRemove}
                  aria-label="Remove"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '0',
                    background: 'transparent',
                    color: 'var(--muted)',
                    fontSize: '16px',
                    cursor: 'pointer',
                  }}
                >
                  ×
                </button>
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ background: 'var(--card2)', borderRadius: '18px', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <span>
              <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>Read-only report link</span>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Anyone with the link sees the white-label dashboard and reports — nothing else.</span>
            </span>
            <button
              onClick={$v.toggleLink}
              aria-label="Toggle link"
              style={{
                width: '36px',
                height: '22px',
                borderRadius: '999px',
                border: '0',
                background: $s($v.linkTr),
                position: 'relative',
                cursor: 'pointer',
                padding: '0',
                flex: 'none',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '3px',
                  left: `${$s($v.linkKn)}px`,
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: 'var(--card)',
                }}
              ></span>
            </button>
          </div>
          {$v.linkOn ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span
                  style={{
                    flex: '1',
                    minWidth: '200px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 14px',
                    borderRadius: '999px',
                    background: 'var(--card)',
                    border: '1px solid var(--line)',
                    fontSize: '13px',
                    color: 'var(--ink2)',
                  }}
                >
                  reports.halcyonhealth.com/s/8fK2q
                </span>
                <button
                  className="ph-17t2asy"
                  onClick={$v.copyLink}
                  style={{
                    height: '40px',
                    padding: '0 16px',
                    background: 'var(--card)',
                    border: '1px solid var(--line2)',
                    borderRadius: '999px',
                    color: 'var(--ink)',
                    font: '14px var(--sans)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Copy link
                </button>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Expires</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {$arr($v.linkExp).map((t: any, $index: number) => (
                    <Fragment key={$index}>
                      <button
                        onClick={t?.onClick}
                        style={{
                          border: `1px solid ${$s(t?.border)}`,
                          background: $s(t?.bg),
                          color: $s(t?.color),
                          borderRadius: '999px',
                          padding: '6px 13px',
                          font: '13px var(--sans)',
                          cursor: 'pointer',
                        }}
                      >
                        {$t(t?.t)}
                      </button>
                    </Fragment>
                  ))}
                </div>
                <span style={{ flex: '1' }}></span>
                <button
                  onClick={$v.togglePw}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'transparent',
                    border: '0',
                    color: 'var(--ink)',
                    font: '13px var(--sans)',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '36px', height: '22px', borderRadius: '999px', background: $s($v.pwTr), position: 'relative' }}>
                    <span
                      style={{
                        position: 'absolute',
                        top: '3px',
                        left: `${$s($v.pwKn)}px`,
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: 'var(--card)',
                      }}
                    ></span>
                  </span>
                  Password
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
