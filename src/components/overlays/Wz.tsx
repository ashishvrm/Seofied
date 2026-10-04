// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function WzOverlay({ $v }: { $v: Vals }) {
  return (
    <>
      <div onClick={$v.closeWz} style={{ position: 'fixed', inset: '0', background: 'rgba(20,28,52,.3)', zIndex: '60' }}></div>
      <div
        style={{
          position: 'fixed',
          top: '6vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(720px,calc(100% - 32px))',
          maxHeight: '88vh',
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
          <div style={{ font: '300 28px/1.1 var(--sans)', color: 'var(--ink)' }}>
            New citation <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>campaign</em>
          </div>
          <button
            onClick={$v.closeWz}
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
            }}
          >
            ×
          </button>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {$arr($v.wzSteps).map((s: any, $index: number) => (
            <Fragment key={$index}>
              <span
                style={{
                  borderRadius: '999px',
                  padding: '6px 14px',
                  fontSize: '13px',
                  background: $s(s?.bg),
                  color: $s(s?.color),
                  border: '1px solid var(--line)',
                }}
              >
                {$t(s?.t)}
              </span>
            </Fragment>
          ))}
        </div>
        {$v.wzS0 ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Which location?</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '10px' }}>
              {$arr($v.wzLocs).map((l: any, $index: number) => (
                <Fragment key={$index}>
                  <button
                    onClick={l?.onClick}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      textAlign: 'left',
                      border: `1px solid ${$s(l?.border)}`,
                      background: $s(l?.bg),
                      color: $s(l?.color),
                      borderRadius: '18px',
                      padding: '14px 16px',
                      cursor: 'pointer',
                      fontFamily: 'var(--sans)',
                    }}
                  >
                    <span style={{ fontSize: '15px' }}>{$t(l?.t)}</span>
                    <span style={{ fontSize: '12px', opacity: '.75' }}>{$t(l?.sub)}</span>
                  </button>
                </Fragment>
              ))}
            </div>
          </Fragment>
        ) : null}
        {$v.wzS1 ? (
          <Fragment>
            <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Pick directory packages</span>
            {$arr($v.wzPkgs).map((p: any, $index: number) => (
              <Fragment key={$index}>
                <button
                  onClick={p?.onClick}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '24px minmax(0,1fr) auto',
                    gap: '12px',
                    alignItems: 'center',
                    textAlign: 'left',
                    border: `1px solid ${$s(p?.border)}`,
                    background: $s(p?.bg),
                    borderRadius: '18px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    fontFamily: 'var(--sans)',
                  }}
                >
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '7px',
                      border: `1.5px solid ${$s(p?.border)}`,
                      background: $s(p?.mbg),
                      color: 'var(--onink)',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {$t(p?.mark)}
                  </span>
                  <span>
                    <span style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>{$t(p?.n)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t(p?.d)}</span>
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--ink)' }}>{$t(p?.c)}</span>
                </button>
              </Fragment>
            ))}
          </Fragment>
        ) : null}
        {$v.wzS2 ? (
          <Fragment>
            <div style={{ background: 'var(--card2)', borderRadius: '18px', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '15px', color: 'var(--ink)' }}>{$t($v.wzLocName)}</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{$t($v.wzSum)}</span>
            </div>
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
              <span>We submit using your master listing details, track every directory until it’s live, and alert you if anything changes later.</span>
            </div>
          </Fragment>
        ) : null}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            borderTop: '1px solid var(--line)',
            paddingTop: '14px',
          }}
        >
          <button
            className="ph-17t2asy"
            onClick={$v.wzBack}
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
            Back
          </button>
          <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{$t($v.wzSum)}</span>
          <button
            onClick={$v.wzNext}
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
            {$t($v.wzNextL)}
          </button>
        </div>
      </div>
    </>
  );
}
