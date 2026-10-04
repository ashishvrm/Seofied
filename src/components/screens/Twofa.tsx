// Generated from the Claude Design prototype (Seofied v3.dc.html), then maintained by hand.
import { Fragment } from 'react';
import { $arr, $css, $s, $t, $val, type Vals } from '@/lib/dc';

export default function TwofaScreen({ $v }: { $v: Vals }) {
  return (
    <>
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div
          style={{
            width: '100%',
            maxWidth: '480px',
            background: 'var(--card)',
            borderRadius: '28px',
            boxShadow: 'var(--shadow)',
            padding: '36px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: 'var(--ink2)' }}>Two-step verification</span>
            <button onClick={$v.goLogin} style={{ background: 'transparent', border: '0', color: 'var(--ink2)', font: '13px var(--sans)', cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
          <div style={{ font: '300 38px/1.05 var(--sans)', letterSpacing: '-0.025em', color: 'var(--ink)' }}>
            Enter your <em style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: '400' }}>code</em>
          </div>
          <div style={{ color: 'var(--muted)', fontSize: '15px', marginTop: '-8px' }}>
            Open your authenticator app. We’ll sign you in as soon as the sixth digit is in.
          </div>
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '8px' }}>
            {$arr($v.codeBoxes).map((b: any, $index: number) => (
              <Fragment key={$index}>
                <div
                  style={{
                    height: '64px',
                    borderRadius: '16px',
                    border: `1.5px solid ${$s(b?.border)}`,
                    background: 'var(--card2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    font: '300 30px var(--sans)',
                    color: 'var(--ink)',
                  }}
                >
                  {$t(b?.ch)}
                </div>
              </Fragment>
            ))}
            <input
              value={$val($v.code)}
              onChange={$v.onCode}
              inputMode="numeric"
              autoFocus={true}
              aria-label="Verification code"
              style={{ position: 'absolute', inset: '0', opacity: '0', width: '100%', cursor: 'text' }}
            />
          </div>
          <button
            onClick={$v.toggleTrust}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'transparent',
              border: '0',
              color: 'var(--text)',
              font: '14px var(--sans)',
              cursor: 'pointer',
              padding: '0',
              alignSelf: 'flex-start',
            }}
          >
            <span
              style={{
                width: '36px',
                height: '22px',
                borderRadius: '999px',
                background: $s($v.trustTrack),
                position: 'relative',
                transition: 'background .2s',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '3px',
                  left: `${$s($v.trustKnob)}px`,
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: 'var(--card)',
                  boxShadow: '0 1px 2px rgba(0,0,0,.2)',
                  transition: 'left .2s',
                }}
              ></span>
            </span>
            Remember this device for 30 days
          </button>
          <div
            style={{
              borderTop: '1px solid var(--line)',
              paddingTop: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: 'var(--muted)',
            }}
          >
            <a href="#twofa">Use a recovery code</a>
            <span>Prototype: any 6 digits</span>
          </div>
        </div>
      </div>
    </>
  );
}
