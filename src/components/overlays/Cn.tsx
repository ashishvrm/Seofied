// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function CnOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeCn} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
      <div
        style={{
          position: 'fixed',
          top: '5vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(560px,calc(100% - 32px))',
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
            <div style={{ font: '300 28px/1.1 var(--sans)', color: 'var(--ink)' }}>
              Connect <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>{$t($v.cnName)}</em>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>Signed in as maya@northwind.agency · you can disconnect any time.</div>
          </div>
          <button
            onClick={$v.closeCn}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Permissions Seofied will request</span>
          {$arr($v.cnScopes).map((s: any, $index: number) => (
            <Fragment key={$index}>
              <button
                onClick={s?.onClick}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textAlign: 'left',
                  background: 'var(--card2)',
                  border: '0',
                  borderRadius: '14px',
                  padding: '12px 14px',
                  color: 'var(--ink)',
                  font: '14px var(--sans)',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '6px',
                    border: `1.5px solid ${$s(s?.border)}`,
                    background: $s(s?.bg),
                    color: 'var(--onink)',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 'none',
                  }}
                >
                  {$t(s?.mark)}
                </span>
                {$t(s?.t)}
              </button>
            </Fragment>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Use this connection for</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {$arr($v.cnClients).map((t: any, $index: number) => (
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
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid var(--line)', paddingTop: '14px' }}>
          <button
            className="ph-17t2asy"
            onClick={$v.closeCn}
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
            Cancel
          </button>
          <button
            className="ph-17lefk7"
            onClick={$v.doConnect}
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
            Connect
          </button>
        </div>
      </div>
    </>
  );
}
